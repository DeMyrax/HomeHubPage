import { getCategories, getServices, moveService } from '#lib/server/db.js';

// Runs on the server before the page is shown. Whatever it returns
// becomes the "data" prop of +page.svelte.
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return {
        categories: getCategories(),
        services: getServices()
    };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Called by the ◀ ▶ buttons on a tile in sort mode
    move: async ({ request }) => {
        const formData = await request.formData();
        // Only accept -1 or 1, whatever else might be sent
        const direction = formData.get('direction') === '-1' ? -1 : 1;
        moveService(Number(formData.get('id')), direction);
        // No redirect: use:enhance reloads the data and the page keeps sort mode switched on
    }
};