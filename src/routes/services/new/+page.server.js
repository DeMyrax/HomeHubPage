import { fail, redirect } from '@sveltejs/kit';
import { addService, getCategories } from '#lib/server/db.js';

// The form needs the list of categories for its drop-down
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return { categories: getCategories() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Runs when the form on this page is submitted
    default: async ({ request }) => {
        const formData = await request.formData();

        // Read the fields. String(... ?? '') turns a missing field into empty text,
        // trim() removes spaces at the start and end.
        const name = String(formData.get('name') ?? '').trim();
        const url = String(formData.get('url') ?? '').trim();
        const icon = String(formData.get('icon') ?? '').trim();
        const categoryId = Number(formData.get('category_id'));

        // Sent back on errors, so the form keeps what the user typed
        const values = { name, url, icon, categoryId };

        // Never trust the browser: check everything again on the server
        if (name === '') {
            return fail(400, { values, error: 'Please enter a name.' });
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            return fail(400, { values, error: 'The URL must start with http:// or https://' });
        }
        const categoryExists = getCategories().some((category) => category.id === categoryId);
        if (!categoryExists) {
            return fail(400, { values, error: 'Please choose a category.' });
        }

        // An empty icon field is stored as null ("no icon")
        addService({ name, url, icon: icon === '' ? null : icon, categoryId });

        // 303 "see other": after saving, send the browser back to the overview
        redirect(303, '/');
    }
};