import { error, fail, redirect } from '@sveltejs/kit';
import { deleteService, getCategories, getService, updateService } from '#lib/server/db.js';
import { readServiceForm } from '#lib/server/service-form.js';
import { listIcons } from '#lib/server/icons.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    // params.id is the part of the address in place of [id], always as text
    const service = getService(Number(params.id));
    if (!service) {
        // Shows SvelteKit's error page, e.g. for /services/999/edit
        error(404, 'Service not found');
    }
    return { service, categories: getCategories(), icons: listIcons() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Called by <form action="?/update">
    update: async ({ request, params }) => {
        const { values, errorMessage } = readServiceForm(await request.formData());
        if (errorMessage) {
            return fail(400, { values, error: errorMessage });
        }

        updateService({
            id: Number(params.id),
            name: values.name,
            url: values.url,
            icon: values.icon || null,
            categoryId: values.categoryId
        });

        redirect(303, '/');
    },

    // Called by <form action="?/delete">
    delete: ({ params }) => {
        deleteService(Number(params.id));
        redirect(303, '/');
    }
};