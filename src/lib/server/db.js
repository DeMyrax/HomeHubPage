import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';

/** @typedef {import('#lib/types.js').Category} Category */
/** @typedef {import('#lib/types.js').Service} Service */

// The database is a single file in the "data" folder, which Git ignores.
mkdirSync('data', { recursive: true });
const db = new DatabaseSync('data/homehub.db');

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
`);

seedIfEmpty();

/** Fills an empty database with placeholder data, so the page is not blank on the first start. */
function seedIfEmpty() {
    // .get() returns the first matching row, or undefined if there is none
    const existing = db.prepare('SELECT id FROM categories LIMIT 1').get();
    if (existing) {
        return; // there is already data, leave it alone
    }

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
        .prepare('SELECT id, name, url, icon, category_id, position FROM services ORDER BY position, name')
        .all();
    return /** @type {Service[]} */ (rows);
}

/**
 * Adds a new service at the end of its category.
 * @param {{ name: string, url: string, icon: string | null, categoryId: number }} service
 */
export function addService({ name, url, icon, categoryId }) {
    // The inner SELECT finds the highest position in this category and adds 1,
    // so the new service is placed last. COALESCE(..., 0) handles an empty category.
    db.prepare(`
        INSERT INTO services (name, url, icon, category_id, position)
        VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(position) + 1, 0) FROM services WHERE category_id = ?))
    `).run(name, url, icon, categoryId, categoryId);
}
/**
 * @param {number} id
 * @returns {Service | undefined} the service with this id, or undefined if there is none
 */
export function getService(id) {
    const row = db
        .prepare('SELECT id, name, url, icon, category_id, position FROM services WHERE id = ?')
        .get(id);
    return /** @type {Service | undefined} */ (row);
}

/**
 * Saves changed values of an existing service. The position stays as it is.
 * @param {{ id: number, name: string, url: string, icon: string | null, categoryId: number }} service
 */
export function updateService({ id, name, url, icon, categoryId }) {
    db.prepare('UPDATE services SET name = ?, url = ?, icon = ?, category_id = ? WHERE id = ?').run(
        name,
        url,
        icon,
        categoryId,
        id
    );
}

/** @param {number} id */
export function deleteService(id) {
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
}