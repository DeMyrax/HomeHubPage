import { getCategories } from './db.js';
import { iconExists } from './icons.js';

/** @type {import('#lib/types.js').StatusMode[]} */
const STATUS_MODES = ['on', 'maintenance', 'off'];

/**
 * Reads the fields of the service form and checks them.
 * Used by both "add" and "edit", so the rules only exist once.
 * @param {FormData} formData
 */
export function readServiceForm(formData) {
    // String(... ?? '') turns a missing field into empty text,
    // trim() removes spaces at the start and end.
    const name = String(formData.get('name') ?? '').trim();
    let url = String(formData.get('url') ?? '').trim();
    const icon = String(formData.get('icon') ?? '').trim();
    const categoryId = Number(formData.get('category_id'));
    // find() returns the matching allowed value, or undefined if the form sent something else.
    // The form only offers the three values, so "something else" means a tampered request: use "on".
    const statusMode = STATUS_MODES.find((mode) => mode === formData.get('status_mode')) ?? 'on';


    // Typed without a protocol, e.g. "192.168.0.10:8080"? Assume http://,
    // otherwise the browser would treat it as a path on the dashboard itself.
    if (url !== '' && !url.includes('://')) {
        url = 'http://' + url;
    }

    // Kept as typed, so the form can show them again after an error
    const values = { name, url, icon, categoryId, statusMode };

    // Never trust the browser: check everything again on the server.
    // errorMessage stays null if everything is fine.
    /** @type {string | null} */
    let errorMessage = null;

    if (name === '') {
        errorMessage = 'Please enter a name.';
    } else if (url === '') {
        errorMessage = 'Please enter a URL.';
    } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        // Only web addresses are allowed, e.g. "javascript:" links could run code
        errorMessage = 'The URL must start with http:// or https://';
    } else if (!getCategories().some((category) => category.id === categoryId)) {
        errorMessage = 'Please choose a category.';
    } else if (icon !== '' && !iconExists(icon)) {
        // The icon comes from the picker, so this only happens if the file was removed meanwhile
        errorMessage = 'The chosen icon no longer exists. Please pick another one.';
    }

    return { values, errorMessage };
}