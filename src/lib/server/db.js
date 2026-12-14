import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';

/** @typedef {import('#lib/types.js').Category} Category */
/** @typedef {import('#lib/types.js').CategoryWithCount} CategoryWithCount */
/** @typedef {import('#lib/types.js').Service} Service */
/** @typedef {import('#lib/types.js').StatusMode} StatusMode */
/** @typedef {import('#lib/types.js').ServiceLink} ServiceLink */
/** @typedef {import('#lib/types.js').BackupTables} BackupTables */

// The database is a single file in the "data" folder, which Git ignores.
const DB_FILE = 'data/homehub.db';
mkdirSync('data', { recursive: true });

// Check this BEFORE opening the database, because opening creates the file
const isNewDatabase = !existsSync(DB_FILE);
const db = new DatabaseSync(DB_FILE);

// SQLite only enforces links between tables (foreign keys) when this is switched on.
db.exec('PRAGMA foreign_keys = ON');

// Create the tables on the first start. "IF NOT EXISTS" makes it safe to run on every start.
db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
        id       INTEGER PRIMARY KEY,
        name     TEXT    NOT NULL UNIQUE,
        position INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
        id          INTEGER PRIMARY KEY,
        name        TEXT    NOT NULL,
        url         TEXT    NOT NULL,
        icon        TEXT,
        category_id INTEGER NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
        position    INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS service_links (
        id         INTEGER PRIMARY KEY,
        service_id INTEGER NOT NULL REFERENCES services (id) ON DELETE CASCADE,
        label      TEXT    NOT NULL,
        url        TEXT    NOT NULL,
        position   INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
`);

// Columns that were added later. "CREATE TABLE IF NOT EXISTS" never changes a table that
// already exists, so new columns are added here, for new and existing databases alike.
// CHECK: the database itself refuses any value other than these three.
addColumnIfMissing(
    'services',
    'status_mode',
    "TEXT NOT NULL DEFAULT 'on' CHECK (status_mode IN ('on', 'maintenance', 'off'))"
);

// Free text for the info panel. Empty text instead of NULL, so there is only one "no note".
addColumnIfMissing('services', 'note', "TEXT NOT NULL DEFAULT ''");

// Only fill in placeholder data when the database file was just created.
// If you delete all categories on purpose, they stay deleted after a restart.
if (isNewDatabase) {
    seedPlaceholders();
}

/**
 * Adds a column to a table, but only if the table doesn't have it yet.
 * @param {string} table - fixed in code, never from user input
 * @param {string} column - name of the new column, fixed in code
 * @param {string} definition - type and rules of the column, written as in CREATE TABLE
 */
function addColumnIfMissing(table, column, definition) {
    // PRAGMA table_info returns one row per column of the table, with its name in "name"
    const columns = db.prepare(`PRAGMA table_info(${table})`).all();
    if (!columns.some((info) => info.name === column)) {
        // Existing rows get the DEFAULT value, e.g. 'on' for status_mode
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
}

/** Fills a brand-new database with placeholder data, so the page is not blank on the first start. */
function seedPlaceholders() {
    // "?" are placeholders. The values are passed separately in .run(), never glued into the SQL text.
    const insertCategory = db.prepare('INSERT INTO categories (name, position) VALUES (?, ?)');
    const insertService = db.prepare(
        'INSERT INTO services (name, url, icon, category_id, position) VALUES (?, ?, ?, ?, ?)'
    );

    // lastInsertRowid is the id the database just gave the new row
    const central = insertCategory.run('Zentral', 0).lastInsertRowid;
    const small = insertCategory.run('Kleine Dienste', 1).lastInsertRowid;

    insertService.run('Nasgul', 'http://192.168.0.10:8080', null, central, 0);
    insertService.run('Portainer01', 'http://192.168.0.11:8080', '/icons/portainer.svg', central, 1);
    insertService.run('Adguard Home', 'http://192.168.0.12:8080', '/icons/adguard-home.svg', central, 2);
    insertService.run('Speedtest', 'http://192.168.0.13:8080', null, small, 0);
}

/** @returns {Category[]} all categories in display order */
export function getCategories() {
    const rows = db.prepare('SELECT id, name, position FROM categories ORDER BY position, name').all();
    return /** @type {Category[]} */ (rows);
}

/** @returns {Service[]} all services in display order */
export function getServices() {
    const rows = db
        .prepare(
            'SELECT id, name, url, icon, category_id, position, status_mode, note FROM services ORDER BY position, name'
        )
        .all();
    return /** @type {Service[]} */ (rows);
}

/**
 * Adds a new service at the end of its category.
 * @param {{ name: string, url: string, icon: string | null, categoryId: number, statusMode: StatusMode, note: string }} service
 * @returns {number} the id of the new service
 */
export function addService({ name, url, icon, categoryId, statusMode, note }) {
    // The inner SELECT finds the highest position in this category and adds 1,
    // so the new service is placed last. COALESCE(..., 0) handles an empty category.
    const result = db.prepare(`
        INSERT INTO services (name, url, icon, category_id, status_mode, note, position)
        VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position) + 1, 0) FROM services WHERE category_id = ?))
    `).run(name, url, icon, categoryId, statusMode, note, categoryId);

    // lastInsertRowid: the id SQLite gave the new row. Needed to save its links.
    return Number(result.lastInsertRowid);
}

/**
 * @param {number} id
 * @returns {Service | undefined} the service with this id, or undefined if there is none
 */
export function getService(id) {
    const row = db
        .prepare(
            'SELECT id, name, url, icon, category_id, position, status_mode, note FROM services WHERE id = ?'
        )
        .get(id);
    return /** @type {Service | undefined} */ (row);
}

/**
 * Saves changed values of an existing service.
 * If its category changes, it moves to the end of the new category.
 * @param {{ id: number, name: string, url: string, icon: string | null, categoryId: number, statusMode: StatusMode, note: string }} service
 */
export function updateService({ id, name, url, icon, categoryId, statusMode, note }) {
    // Inside an UPDATE, "category_id" and "position" still mean the OLD values,
    // so CASE can compare the old category with the new one (the "?").
    db.prepare(`
        UPDATE services
        SET name = ?,
            url = ?,
            icon = ?,
            status_mode = ?,
            note = ?,
            position = CASE
                WHEN category_id = ? THEN position
                ELSE (SELECT COALESCE(MAX(position) + 1, 0) FROM services WHERE category_id = ?)
            END,
            category_id = ?
        WHERE id = ?
    `).run(name, url, icon, statusMode, note, categoryId, categoryId, categoryId, id);
}
/** @param {number} id */
export function deleteService(id) {
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
}


/**
 * @param {number} serviceId
 * @returns {ServiceLink[]} the additional links of one service, in their saved order
 */
export function getLinks(serviceId) {
    const rows = db
        .prepare('SELECT id, label, url FROM service_links WHERE service_id = ? ORDER BY position')
        .all(serviceId);
    return /** @type {ServiceLink[]} */ (rows);
}

/**
 * All additional links of all services, for the overview.
 * @returns {Record<number, ServiceLink[]>} e.g. { 3: [link, link], 7: [link] }
 */
export function getLinksByService() {
    const rows = db
        .prepare('SELECT id, service_id, label, url FROM service_links ORDER BY service_id, position')
        .all();

    // Sort the rows into one list per service. Services without links don't appear at all.
    /** @type {Record<number, ServiceLink[]>} */
    const byService = {};
    for (const row of rows) {
        const serviceId = Number(row.service_id);
        // "??=" only assigns if there is nothing yet: creates the list for the first link of a service
        byService[serviceId] ??= [];
        byService[serviceId].push({ id: Number(row.id), label: String(row.label), url: String(row.url) });
    }
    return byService;
}

/**
 * Replaces all additional links of a service with the given ones.
 * Deleting everything and inserting the new list is much simpler than working out
 * which links were added, changed, moved or removed, and gives the same result.
 * @param {number} serviceId
 * @param {{ label: string, url: string }[]} links - in the order they should be shown
 */
export function saveLinks(serviceId, links) {
    const insert = db.prepare(
        'INSERT INTO service_links (service_id, label, url, position) VALUES (?, ?, ?, ?)'
    );

    // In a transaction, so a service never ends up with only half of its links
    db.exec('BEGIN');
    try {
        db.prepare('DELETE FROM service_links WHERE service_id = ?').run(serviceId);
        links.forEach((link, index) => insert.run(serviceId, link.label, link.url, index));
        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }
}

/** @returns {CategoryWithCount[]} all categories in display order, each with its number of services */
export function getCategoriesWithCounts() {
    // LEFT JOIN: puts each category next to its services. "LEFT" keeps categories without services.
    // GROUP BY + COUNT: squeezes that back into one row per category and counts its services.
    const rows = db
        .prepare(
            `SELECT categories.id, categories.name, categories.position,
                    COUNT(services.id) AS service_count
             FROM categories
             LEFT JOIN services ON services.category_id = categories.id
             GROUP BY categories.id
             ORDER BY categories.position, categories.name`
        )
        .all();
    return /** @type {CategoryWithCount[]} */ (rows);
}

/**
 * Finds a category by name, ignoring upper and lower case ("media" also finds "Media").
 * @param {string} name
 * @returns {Category | undefined}
 */
export function findCategoryByName(name) {
    const row = db
        .prepare('SELECT id, name, position FROM categories WHERE name = ? COLLATE NOCASE')
        .get(name);
    return /** @type {Category | undefined} */ (row);
}

/**
 * Adds a new category at the end of the list.
 * @param {string} name
 */
export function addCategory(name) {
    db.prepare(
        'INSERT INTO categories (name, position) VALUES (?, (SELECT COALESCE(MAX(position) + 1, 0) FROM categories))'
    ).run(name);
}

/**
 * @param {number} id
 * @param {string} name
 */
export function renameCategory(id, name) {
    db.prepare('UPDATE categories SET name = ? WHERE id = ?').run(name, id);
}

/**
 * Deletes a category. Its services are deleted too, because the services table
 * was created with "ON DELETE CASCADE".
 * @param {number} id
 */
export function deleteCategory(id) {
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
}

/**
 * Returns a copy of the list in which one id has swapped places with its neighbour.
 * If it is already at the start (or end), the list comes back unchanged.
 * @param {number[]} ids - ids in their current display order
 * @param {number} id - the id to move
 * @param {number} direction - -1 = one place earlier, 1 = one place later
 * @returns {number[]}
 */
export function moveInList(ids, id, direction) {
    const index = ids.indexOf(id); // position in the list, or -1 if not found
    const target = index + direction;
    if (index === -1 || target < 0 || target >= ids.length) {
        return ids; // nothing to move
    }

    const result = [...ids]; // copy, so the original list stays untouched
    [result[index], result[target]] = [result[target], result[index]]; // swap the two
    return result;
}

/**
 * Saves the order 0, 1, 2, ... for the given ids, all at once in a transaction.
 * @param {string} table - 'services' or 'categories' (fixed in code, never from user input)
 * @param {number[]} ids - ids in their new order
 */
function savePositions(table, ids) {
    const update = db.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`);

    // A transaction: either ALL updates are saved, or (if one fails) none of them.
    db.exec('BEGIN');
    try {
        ids.forEach((id, index) => update.run(index, id));
        db.exec('COMMIT'); // make all changes permanent
    } catch (error) {
        db.exec('ROLLBACK'); // undo everything since BEGIN
        throw error; // pass the error on, so it is not silently swallowed
    }
}

/**
 * Moves a service one place earlier or later within its category.
 * @param {number} id
 * @param {number} direction - -1 = earlier, 1 = later
 */
export function moveService(id, direction) {
    const service = getService(id);
    if (!service) {
        return;
    }

    // All services of the same category, in the order they are shown
    const rows = db
        .prepare('SELECT id FROM services WHERE category_id = ? ORDER BY position, name')
        .all(service.category_id);
    const ids = rows.map((row) => Number(row.id));

    savePositions('services', moveInList(ids, id, direction));
}

/**
 * Moves a category one place up or down.
 * @param {number} id
 * @param {number} direction - -1 = up, 1 = down
 */
export function moveCategory(id, direction) {
    const ids = getCategories().map((category) => category.id);
    savePositions('categories', moveInList(ids, id, direction));
}

/**
 * @param {string} key - e.g. "title"
 * @returns {string | null} the saved value, or null if the setting was never saved
 */
export function getSetting(key) {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? String(row.value) : null;
}

/**
 * Saves a setting. null removes it, so its default value applies again.
 * @param {string} key
 * @param {string | null} value
 */
export function setSetting(key, value) {
    if (value === null) {
        db.prepare('DELETE FROM settings WHERE key = ?').run(key);
        return;
    }
    // "Upsert": insert a new row, or if this key already exists (ON CONFLICT),
    // update the existing row instead. "excluded" means the row we tried to insert.
    db.prepare(`
        INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT (key) DO UPDATE SET value = excluded.value
    `).run(key, value);
}

/** @returns {BackupTables} the content of all tables, for a backup */
export function exportData() {
    const tables = {
        categories: db.prepare('SELECT id, name, position FROM categories ORDER BY id').all(),
        services: db
            .prepare(
                'SELECT id, name, url, icon, category_id, position, status_mode, note FROM services ORDER BY id'
            )
            .all(),
        links: db
            .prepare('SELECT service_id, label, url, position FROM service_links ORDER BY service_id, position')
            .all(),
        settings: db.prepare('SELECT key, value FROM settings ORDER BY key').all()
    };
    return /** @type {BackupTables} */ (tables);
}

/**
 * Deletes everything and fills the tables with the content of a backup.
 * All in one transaction: if the database refuses even one row (wrong status value,
 * service pointing to a category that doesn't exist, duplicate category name, ...),
 * ROLLBACK undoes everything and the old data stays exactly as it was.
 * @param {BackupTables} tables
 */
export function replaceAllData({ categories, services, links, settings }) {
    const insertCategory = db.prepare('INSERT INTO categories (id, name, position) VALUES (?, ?, ?)');
    const insertService = db.prepare(`
        INSERT INTO services (id, name, url, icon, category_id, position, status_mode, note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertLink = db.prepare(
        'INSERT INTO service_links (service_id, label, url, position) VALUES (?, ?, ?, ?)'
    );
    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');

    db.exec('BEGIN');
    try {
        // Deleting the categories is enough: ON DELETE CASCADE removes their services,
        // and with the services their links
        db.exec('DELETE FROM categories');

        // Order matters: categories first, because services point to them, then services, then links
        for (const category of categories) {
            insertCategory.run(category.id, category.name, category.position);
        }
        for (const service of services) {
            insertService.run(
                service.id,
                service.name,
                service.url,
                service.icon,
                service.category_id,
                service.position,
                service.status_mode,
                service.note
            );
        }
        for (const link of links) {
            insertLink.run(link.service_id, link.label, link.url, link.position);
        }


        // Older backups have no settings: then the current settings stay as they are
        if (settings !== undefined) {
            db.exec('DELETE FROM settings');
            for (const setting of settings) {
                insertSetting.run(setting.key, setting.value);
            }
        }

        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }
}