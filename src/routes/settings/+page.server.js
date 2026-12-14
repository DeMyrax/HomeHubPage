import { fail } from '@sveltejs/kit';
import { DEFAULT_TITLE, TITLE_MAX_LENGTH, saveTitle } from '#lib/server/settings.js';

// The current title comes from +layout.server.js. This page only adds the rules for the field.
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return { defaultTitle: DEFAULT_TITLE, titleMaxLength: TITLE_MAX_LENGTH };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    save: async ({ request }) => {
        const formData = await request.formData();
        const title = String(formData.get('title') ?? '');

        const error = saveTitle(title);
        if (error !== null) {
            // Send the typed title back, so it is not lost
            return fail(400, { error, title });
        }
        return { saved: true };
    }
};