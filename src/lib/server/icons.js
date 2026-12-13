import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    renameSync,
    rmSync,
    writeFileSync
} from 'node:fs';
import { extname, join } from 'node:path';

// All icons live here at runtime: starter, uploaded and downloaded ones.
// It is inside "data", so the icons survive updates and are not committed to Git.
const ICON_DIR = 'data/icons';

// The small icon set that ships with the project (see starter-icons/README.md)
const STARTER_DIR = 'starter-icons';

const MAX_UPLOAD_SIZE = 512 * 1024; // 512 KB

// Allowed file endings and the Content-Type the browser needs for each
/** @type {Record<string, string>} */
const CONTENT_TYPES = {
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp'
};

// A pattern for valid icon file names: lower-case letters, digits and dashes,
// then one of the allowed endings. Blocks tricks like "../../data/homehub.db".
const VALID_FILE_NAME = /^[a-z0-9-]+\.(svg|png|webp)$/;

// On the first start, create the icon folder and copy the starter icons into it.
// Like the placeholder data in the database, this only happens once.
if (!existsSync(ICON_DIR)) {
    mkdirSync(ICON_DIR, { recursive: true });
    if (existsSync(STARTER_DIR)) {
        for (const file of readdirSync(STARTER_DIR)) {
            if (VALID_FILE_NAME.test(file)) {
                copyFileSync(join(STARTER_DIR, file), join(ICON_DIR, file));
            }
        }
    }
}

/** @returns {import('#lib/types.js').Icon[]} all icons on the server, sorted by name */
export function listIcons() {
    return readdirSync(ICON_DIR)
        .filter((file) => VALID_FILE_NAME.test(file))
        .sort()
        .map((file) => ({
            name: file.replace(/\.[a-z]+$/, ''), // "portainer.svg" -> "portainer"
            url: `/icons/${file}`
        }));
}

/**
 * Checks that an icon address points to an existing icon on this server.
 * @param {string} url - e.g. "/icons/portainer.svg"
 */
export function iconExists(url) {
    if (!url.startsWith('/icons/')) {
        return false;
    }
    const file = url.slice('/icons/'.length);
    return VALID_FILE_NAME.test(file) && existsSync(join(ICON_DIR, file));
}

/**
 * Reads one icon file, for sending it to the browser.
 * @param {string} file - file name, e.g. "portainer.svg"
 * @returns {{ data: Uint8Array<ArrayBuffer>, type: string } | null} null if there is no such icon
 */
export function readIcon(file) {
    if (!VALID_FILE_NAME.test(file)) {
        return null;
    }
    const path = join(ICON_DIR, file);
    if (!existsSync(path)) {
        return null;
    }
    // new Uint8Array(...) turns Node's file buffer into a plain byte array that Response accepts
    return { data: new Uint8Array(readFileSync(path)), type: CONTENT_TYPES[extname(file)] };
}

/**
 * Saves an uploaded icon in the icon folder.
 * @param {FormDataEntryValue | null} file - the value of the file field
 * @returns {Promise<{ url: string | null, error: string | null }>}
 *   url: address of the saved icon, or null if no file was chosen
 */
export async function saveUploadedIcon(file) {
    // No file chosen: the browser sends an empty file (size 0), or nothing at all
    if (!(file instanceof File) || file.size === 0) {
        return { url: null, error: null };
    }

    const extension = extname(file.name).toLowerCase();
    if (!(extension in CONTENT_TYPES)) {
        return { url: null, error: 'Icons must be SVG, PNG or WebP files.' };
    }
    if (file.size > MAX_UPLOAD_SIZE) {
        return { url: null, error: 'The icon file can be at most 512 KB.' };
    }

    // Turn the original name into a safe one: "My Icon (1).PNG" -> "my-icon-1.png"
    const base =
        file.name
            .slice(0, -extension.length)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-') // everything else becomes a dash
            .replace(/^-+|-+$/g, '') // no dashes at the start or end
            .slice(0, 50) || 'icon'; // not too long, and never empty

    // Never overwrite an existing icon: add -2, -3, ... until the name is free
    let fileName = base + extension;
    let counter = 2;
    while (existsSync(join(ICON_DIR, fileName))) {
        fileName = `${base}-${counter}${extension}`;
        counter++;
    }

    // Read the uploaded data and write it to disk
    const data = new Uint8Array(await file.arrayBuffer());
    writeFileSync(join(ICON_DIR, fileName), data);
    return { url: `/icons/${fileName}`, error: null };
}

/**
 * Stores an icon that was downloaded from the online collection.
 * @param {string} file - file name, e.g. "frigate-light.svg"
 * @param {Uint8Array} data - the file content
 * @returns {import('#lib/types.js').Icon} the stored icon
 */
export function storeIcon(file, data) {
    if (!VALID_FILE_NAME.test(file)) {
        throw new Error(`Invalid icon file name: ${file}`);
    }
    writeFileSync(join(ICON_DIR, file), data);
    return { name: file.replace(/\.[a-z]+$/, ''), url: `/icons/${file}` };
}

/** @returns {{ file: string, data: Uint8Array }[]} every icon file with its content, for a backup */
export function readAllIcons() {
    return readdirSync(ICON_DIR)
        .filter((file) => VALID_FILE_NAME.test(file))
        .map((file) => ({ file, data: new Uint8Array(readFileSync(join(ICON_DIR, file))) }));
}

/**
 * Whether a file from a backup may become an icon: same name rules and size limit as uploads.
 * @param {string} file - e.g. "portainer.svg"
 * @param {number} size - in bytes
 */
export function isValidIconFile(file, size) {
    return VALID_FILE_NAME.test(file) && size <= MAX_UPLOAD_SIZE;
}

/**
 * Replaces all icons on the server with the given ones.
 * @param {{ file: string, data: Uint8Array }[]} icons - names already checked with isValidIconFile
 */
export function replaceAllIcons(icons) {
    const newDir = ICON_DIR + '-restore';

    // 1. Write all new icons into a separate folder first. If that fails (e.g. disk full),
    //    the current icons are still untouched. rmSync first removes leftovers of an
    //    earlier attempt; "force" = no error if there are none.
    rmSync(newDir, { recursive: true, force: true });
    mkdirSync(newDir);
    for (const icon of icons) {
        writeFileSync(join(newDir, icon.file), icon.data);
    }

    // 2. Remove the current icons and move the new ones in. Moving (renameSync) within
    //    the same drive is instant, the file content is not copied again.
    for (const file of readdirSync(ICON_DIR)) {
        rmSync(join(ICON_DIR, file), { force: true });
    }
    for (const icon of icons) {
        renameSync(join(newDir, icon.file), join(ICON_DIR, icon.file));
    }
    rmSync(newDir, { recursive: true, force: true });
}