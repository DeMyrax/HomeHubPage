import { getSetting, setSetting } from './db.js';

// Used whenever no own title was saved
export const DEFAULT_TITLE = 'HomeHub';

// Short enough to fit next to the search and menu buttons on a phone
export const TITLE_MAX_LENGTH = 40;

/** @returns {string} the title of the dashboard */
export function getTitle() {
    // "??" uses the default if getSetting returns null (nothing saved yet)
    return getSetting('title') ?? DEFAULT_TITLE;
}

/**
 * Checks and saves a new title.
 * @param {string} title - as typed into the form
 * @returns {string | null} an error message, or null if it was saved
 */
export function saveTitle(title) {
    const text = title.trim();
    if (text.length > TITLE_MAX_LENGTH) {
        return `The title can be at most ${TITLE_MAX_LENGTH} characters long.`;
    }
    // Empty field: remove the saved title, so the default "HomeHub" is used again
    setSetting('title', text === '' ? null : text);
    return null;
}