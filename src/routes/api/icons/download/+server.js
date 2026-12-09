import { json } from '@sveltejs/kit';
import { downloadOnlineIcon } from '#lib/server/icon-catalog.js';

// POST /api/icons/download with { "file": "frigate-light.svg" }  ->  { icon: { name, url } }
/** @type {import('./$types').RequestHandler} */
export async function POST({ request }) {
    // The browser sends JSON. If it isn't valid JSON, treat it as an empty object.
    const body = await request.json().catch(() => ({}));
    const file = typeof body.file === 'string' ? body.file : '';

    const result = await downloadOnlineIcon(file);
    if (!result.icon) {
        // 400 = the request could not be fulfilled; the page shows the message
        return json({ error: result.error }, { status: 400 });
    }
    return json({ icon: result.icon });
}