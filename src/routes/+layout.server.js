import { getTitle } from '#lib/server/settings.js';

// A load function in +layout.server.js runs for EVERY page, because the layout surrounds
// all of them. Its data is available in +layout.svelte and in every page.
/** @type {import('./$types').LayoutServerLoad} */
export function load() {
    return { title: getTitle() };
}