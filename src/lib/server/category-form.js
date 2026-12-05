import { findCategoryByName } from './db.js';

/**
 * Checks a category name. Returns an error message, or null if the name is fine.
 * @param {string} name - already trimmed
 * @param {number | null} ownId - id of the category being renamed (it may keep its own name), null when adding
 * @returns {string | null}
 */
export function checkCategoryName(name, ownId) {
    if (name === '') {
        return 'Please enter a name.';
    }
    if (name.length > 40) {
        return 'The name can be at most 40 characters long.';
    }

    // A different category with the same name? (Upper/lower case doesn't count as different.)
    const existing = findCategoryByName(name);
    if (existing && existing.id !== ownId) {
        return `A category named "${existing.name}" already exists.`;
    }

    return null;
}