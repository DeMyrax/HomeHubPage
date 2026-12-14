import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { exportData, replaceAllData } from './db.js';
import { isValidIconFile, readAllIcons, replaceAllIcons } from './icons.js';
import { isWebUrl } from './service-form.js';
import { startStatusChecks } from './status.js';

/** @typedef {import('#lib/types.js').BackupTables} BackupTables */

// Inside the ZIP: this file holds the data, the icons are in the folder "icons/"
const DATA_FILE = 'homehub-backup.json';

// Written into every backup, so a restore can tell a HomeHub backup from any other ZIP,
// and a later HomeHub version could still read older backups if the format ever changes
const FORMAT = 'homehub-backup';
const VERSION = 1;

// A real backup never contains a single file this big. Larger files are not even unpacked,
// so a manipulated ZIP can't fill up the memory.
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

/** @returns {Uint8Array} a ZIP file with all data and all icons */
export function createBackup() {
    const data = {
        format: FORMAT,
        version: VERSION,
        createdAt: new Date().toISOString(),
        ...exportData() // "..." copies categories, services and links into this object
    };

    // fflate builds the ZIP from an object: names are file names, a nested object is a folder
    /** @type {Record<string, Uint8Array>} */
    const icons = {};
    for (const icon of readAllIcons()) {
        icons[icon.file] = icon.data;
    }

    return zipSync({
        // strToU8 turns text into bytes. "null, 2" indents the JSON, so it is readable in an editor.
        [DATA_FILE]: strToU8(JSON.stringify(data, null, 2)),
        icons
    });
}

/**
 * Checks that "rows" is a list of objects that all have the given fields with the right kind of value.
 * @param {unknown} rows - anything, it comes from a file
 * @param {Record<string, 'integer' | 'text' | 'text or null'>} fields - field name and expected kind
 */
function hasValidRows(rows, fields) {
    if (!Array.isArray(rows)) {
        return false;
    }
    return rows.every((row) => {
        if (typeof row !== 'object' || row === null) {
            return false;
        }
        // Object.entries turns { id: 'integer', name: 'text' } into [['id', 'integer'], ['name', 'text']]
        return Object.entries(fields).every(([field, kind]) => {
            const value = row[field];
            if (kind === 'integer') return Number.isInteger(value);
            if (kind === 'text') return typeof value === 'string';
            return value === null || typeof value === 'string';
        });
    });
}

/**
 * Checks a backup file completely and, only if everything is fine, replaces all data and icons with it.
 * @param {Uint8Array} zip - the uploaded file
 * @returns {{ error: string } | { error: null, counts: { categories: number, services: number, icons: number } }}
 */
export function restoreBackup(zip) {
    // 1. Unpack. "filter" is asked for every file before unpacking it and skips oversized ones.
    /** @type {Record<string, Uint8Array>} */
    let files;
    try {
        files = unzipSync(zip, { filter: (file) => file.originalSize <= MAX_FILE_SIZE });
    } catch {
        return { error: 'This is not a valid ZIP file.' };
    }

    // 2. Read the data file and check its structure
    if (!files[DATA_FILE]) {
        return { error: 'This ZIP file is not a HomeHub backup.' };
    }
    let data;
    try {
        data = JSON.parse(strFromU8(files[DATA_FILE]));
    } catch {
        return { error: 'The backup data is damaged and cannot be read.' };
    }
    if (data?.format !== FORMAT) {
        return { error: 'This ZIP file is not a HomeHub backup.' };
    }
    if (data.version !== VERSION) {
        return { error: `This backup has version ${data.version}, which this HomeHub cannot read.` };
    }
    const valid =
        hasValidRows(data.categories, { id: 'integer', name: 'text', position: 'integer' }) &&
        hasValidRows(data.services, {
            id: 'integer',
            name: 'text',
            url: 'text',
            icon: 'text or null',
            category_id: 'integer',
            position: 'integer',
            status_mode: 'text',
            note: 'text'
        }) &&
        hasValidRows(data.links, { service_id: 'integer', label: 'text', url: 'text', position: 'integer' }) &&
        // Settings are optional (older backups don't have them), but if they are there, they must be valid
        (data.settings === undefined || hasValidRows(data.settings, { key: 'text', value: 'text' }));
    if (!valid) {
        return { error: 'The backup data is incomplete or damaged.' };
    }
    /** @type {BackupTables} */
    const tables = data;

    // 3. Collect the icons from the "icons/" folder, with the same rules as for uploads
    /** @type {{ file: string, data: Uint8Array }[]} */
    const icons = [];
    for (const [path, content] of Object.entries(files)) {
        // Only files directly in "icons/". Folder entries end with "/" and are skipped.
        if (!path.startsWith('icons/') || path.endsWith('/')) {
            continue;
        }
        const file = path.slice('icons/'.length);
        if (!isValidIconFile(file, content.length)) {
            return { error: `The backup contains an invalid icon file: ${file}` };
        }
        icons.push({ file, data: content });
    }

    // 4. Check what the database can't: only web addresses (a "javascript:" address
    //    in a manipulated backup could run code), and every icon a service uses must be there
    const iconFiles = new Set(icons.map((icon) => icon.file));
    for (const service of tables.services) {
        if (!isWebUrl(service.url)) {
            return { error: `The service "${service.name}" has an invalid address.` };
        }
        if (service.icon !== null && !iconFiles.has(service.icon.replace(/^\/icons\//, ''))) {
            return { error: `The icon of "${service.name}" is missing in the backup.` };
        }
    }
    if (tables.links.some((link) => !isWebUrl(link.url))) {
        return { error: 'The backup contains a link with an invalid address.' };
    }

    // 5. Everything checked: replace. The database first, because it can still refuse
    //    something (e.g. a duplicate category name). Then nothing has changed yet.
    try {
        replaceAllData(tables);
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return { error: `The database refused the backup, nothing was changed (${reason}).` };
    }
    replaceAllIcons(icons);

    // Check all services right away, so the dots match the restored services
    startStatusChecks();

    return {
        error: null,
        counts: { categories: tables.categories.length, services: tables.services.length, icons: icons.length }
    };
}