import { fail, redirect } from '@sveltejs/kit';
import { addCategory, deleteCategory, getCategoriesWithCounts, moveCategory, renameCategory } from '#lib/server/db.js';
import { checkCategoryName } from '#lib/server/category-form.js';

/** @type {import('./$types').PageServerLoad} */
export function load() {
    return { categories: getCategoriesWithCounts() };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
    // Called by <form action="?/add">
    add: async ({ request }) => {
        const formData = await request.formData();
        const name = String(formData.get('name') ?? '').trim();

        const errorMessage = checkCategoryName(name, null);
        if (errorMessage) {
            // formId tells the page which form the error belongs to
            return fail(400, { formId: 'add', name, error: errorMessage });
        }

        addCategory(name);
        redirect(303, '/categories');
    },

    // Called by <form action="?/rename">, there is one per category
    rename: async ({ request }) => {
        const formData = await request.formData();
        // The hidden "id" field says which category this form belongs to
        const id = Number(formData.get('id'));
        const name = String(formData.get('name') ?? '').trim();

        const errorMessage = checkCategoryName(name, id);
        if (errorMessage) {
            return fail(400, { formId: id, name, error: errorMessage });
        }

        renameCategory(id, name);
        redirect(303, '/categories');
    },

    // Called by <form action="?/delete">, there is one per category. Deletes its services too.
    delete: async ({ request }) => {
        const formData = await request.formData();
        deleteCategory(Number(formData.get('id')));
        redirect(303, '/categories');
    },
    // Called by the ▲ ▼ buttons. No redirect: with use:enhance the page stays where it is.
    move: async ({ request }) => {
        const formData = await request.formData();
        // Only accept -1 or 1, whatever else might be sent
        const direction = formData.get('direction') === '-1' ? -1 : 1;
        moveCategory(Number(formData.get('id')), direction);
    }
};