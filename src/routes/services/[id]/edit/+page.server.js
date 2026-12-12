import { error, fail, redirect } from '@sveltejs/kit';
import {
    deleteService,
    getCategories,
    getLinks,
    getService,
    saveLinks,
    updateService
} from '#lib/server/db.js';
import { listIcons, saveUploadedIcon } from '#lib/server/icons.js';
import { readServiceForm } from '#lib/server/service-form.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    // params.id is the part of the address in place of [id], always as text
    const service = getService(Number(params.id));
    if (!service) {
        // Shows SvelteKit's error page, e.g. for /services/999/edit
        error(404, 'Service not found');
    }
    return { service, links: getLinks(service.id), categories: getCategories(), icons: listIcons() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Called by <form action="?/update">
    update: async ({ request, params }) => {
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

        const id = Number(params.id);
        updateService({
            id,
            name: values.name,
            url: values.url,
            // An uploaded file wins over the icon chosen in the picker
            icon: upload.url ?? (values.icon || null),
            categoryId: values.categoryId,
            statusMode: values.statusMode,
            note: values.note
        });
        saveLinks(id, values.links);

        redirect(303, '/');
    },

    // Called by <form action="?/delete">
    delete: ({ params }) => {
        deleteService(Number(params.id));
        redirect(303, '/');
    }
};