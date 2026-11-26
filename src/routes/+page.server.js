import { getCategories, getServices } from '#lib/server/db.js';

// Runs on the server before the page is shown. Whatever it returns
// becomes the "data" prop of +page.svelte.
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return {
        categories: getCategories(),
        services: getServices()
    };
}