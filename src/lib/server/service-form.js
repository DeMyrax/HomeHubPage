import { getCategories } from './db.js';
import { iconExists } from './icons.js';

/** @type {import('#lib/types.js').StatusMode[]} */
const STATUS_MODES = ['on', 'maintenance', 'off'];

/** Longest allowed note, so the info panel stays small */
const NOTE_MAX_LENGTH = 500;

/**
 * Typed without a protocol, e.g. "192.168.0.10:8080"? Assume http://,
 * otherwise the browser would treat it as a path on the dashboard itself.
 * @param {string} url
 */
function withProtocol(url) {
    return url !== '' && !url.includes('://') ? 'http://' + url : url;
}

/**
 * Only web addresses are allowed, e.g. "javascript:" links could run code.
 * Exported, because restoring a backup checks its addresses with the same rule.
 * @param {string} url
 */
export function isWebUrl(url) {
    return url.startsWith('http://') || url.startsWith('https://');
}

/**
 * Reads the fields of the service form and checks them.
 * Used by both "add" and "edit", so the rules only exist once.
 * @param {FormData} formData
 */
export function readServiceForm(formData) {
    // String(... ?? '') turns a missing field into empty text,
    // trim() removes spaces at the start and end.
    const name = String(formData.get('name') ?? '').trim();
    const url = withProtocol(String(formData.get('url') ?? '').trim());
    const icon = String(formData.get('icon') ?? '').trim();
    const categoryId = Number(formData.get('category_id'));
    // find() returns the matching allowed value, or undefined if the form sent something else.
    // The form only offers the three values, so "something else" means a tampered request: use "on".
    const statusMode = STATUS_MODES.find((mode) => mode === formData.get('status_mode')) ?? 'on';

    // Browsers send line breaks in a <textarea> as two characters ("\r\n").
    // Turned into one ("\n"), so the length matches what the browser counted.
    const note = String(formData.get('note') ?? '')
        .replaceAll('\r\n', '\n')
        .trim();

    // Every link row has two fields with the same names. getAll() returns all of them
    // as a list, in the order of the rows, so labels[0] and urls[0] belong together.
    const labels = formData.getAll('link_label').map((value) => String(value).trim());
    const urls = formData.getAll('link_url').map((value) => withProtocol(String(value).trim()));
    const links = labels
        .map((label, index) => ({ label, url: urls[index] ?? '' }))
        .filter((link) => link.label !== '' || link.url !== ''); // completely empty rows are ignored

    // Kept as typed, so the form can show them again after an error
    const values = { name, url, icon, categoryId, statusMode, note, links };

    // Never trust the browser: check everything again on the server.
    // errorMessage stays null if everything is fine.
    /** @type {string | null} */
    let errorMessage = null;

    if (name === '') {
        errorMessage = 'Please enter a name.';
    } else if (url === '') {
        errorMessage = 'Please enter a URL.';
    } else if (!isWebUrl(url)) {
        errorMessage = 'The URL must start with http:// or https://';
    } else if (!getCategories().some((category) => category.id === categoryId)) {
        errorMessage = 'Please choose a category.';
    } else if (icon !== '' && !iconExists(icon)) {
        // The icon comes from the picker, so this only happens if the file was removed meanwhile
        errorMessage = 'The chosen icon no longer exists. Please pick another one.';
    } else if (note.length > NOTE_MAX_LENGTH) {
        errorMessage = `The note can be at most ${NOTE_MAX_LENGTH} characters long.`;
    } else if (links.some((link) => link.url === '')) {
        // A label alone is not enough, but a URL without a label is fine
        errorMessage = 'Every additional link needs a URL.';
    } else if (links.some((link) => !isWebUrl(link.url))) {
        errorMessage = 'Additional links must start with http:// or https://';
    }

    return { values, errorMessage };
}