import { fail, redirect } from '@sveltejs/kit';
import { addService, getCategories } from '#lib/server/db.js';
import { readServiceForm } from '#lib/server/service-form.js';
import { listIcons } from '#lib/server/icons.js';

// The form needs the list of categories for its drop-down
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return { categories: getCategories(), icons: listIcons() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Runs when the form on this page is submitted
    default: async ({ request }) => {
        const { values, errorMessage } = readServiceForm(await request.formData());
        if (errorMessage) {
            return fail(400, { values, error: errorMessage });
        }

        // "|| null": an empty icon field becomes null ("no icon")
        addService({ name: values.name, url: values.url, icon: values.icon || null, categoryId: values.categoryId });

        // 303 "see other": after saving, send the browser back to the overview
        redirect(303, '/');
    }
};