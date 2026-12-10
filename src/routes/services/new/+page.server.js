import { fail, redirect } from '@sveltejs/kit';
import { addService, getCategories } from '#lib/server/db.js';
import { listIcons, saveUploadedIcon } from '#lib/server/icons.js';
import { readServiceForm } from '#lib/server/service-form.js';

// The form needs the categories for its drop-down and the icons for the picker
/** @type {import('./$types').PageServerLoad} */
export function load() {
    return { categories: getCategories(), icons: listIcons() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Runs when the form on this page is submitted
    default: async ({ request }) => {
        const formData = await request.formData();
        const { values, errorMessage } = readServiceForm(formData);
        if (errorMessage) {
            return fail(400, { values, error: errorMessage });
        }

        // Only saved once the other fields are valid, so no stray files are left behind
        const upload = await saveUploadedIcon(formData.get('icon_file'));
        if (upload.error) {
            return fail(400, { values, error: upload.error });
        }

        addService({
            name: values.name,
            url: values.url,
            // An uploaded file wins over the icon chosen in the picker
            icon: upload.url ?? (values.icon || null),
            categoryId: values.categoryId,
            statusMode: values.statusMode
        });

        // 303 "see other": after saving, send the browser back to the overview
        redirect(303, '/');
    }
};