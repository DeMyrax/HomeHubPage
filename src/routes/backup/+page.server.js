import { fail } from '@sveltejs/kit';
import { restoreBackup } from '#lib/server/backup.js';

/** @satisfies {import('./$types').Actions} */
export const actions = {
    restore: async ({ request }) => {
        const formData = await request.formData();
        const file = formData.get('backup');

        // No file chosen: the browser sends an empty file (size 0), or nothing at all
        if (!(file instanceof File) || file.size === 0) {
            return fail(400, { error: 'Please choose a backup file.' });
        }

        const result = restoreBackup(new Uint8Array(await file.arrayBuffer()));
        if (result.error !== null) {
            return fail(400, { error: result.error });
        }
        // Shown on the page as a success message
        return { restored: result.counts };
    }
};