import { getCategories, getLinksByService, getServices, moveService } from '#lib/server/db.js';
import { getStatuses } from '#lib/server/status.js';

// Runs on the server before the page is shown. Whatever it returns
// becomes the "data" prop of +page.svelte.
/** @type {import('./$types').PageServerLoad} */
export function load({ depends }) {
    // A label for this load function: invalidate('app:status') in the page runs it again
    depends('app:status');

    return {
        categories: getCategories(),
        services: getServices(),
        statuses: getStatuses(),
        links: getLinksByService()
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