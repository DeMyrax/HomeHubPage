import { json } from '@sveltejs/kit';
import { searchOnlineIcons } from '#lib/server/icon-catalog.js';

// GET /api/icons/search?q=frig  ->  { online: true, icons: [{ name, file, preview }, ...] }
/** @type {import('./$types').RequestHandler} */
export async function GET({ url }) {
    // url.searchParams reads the part of the address after the "?"
    const query = url.searchParams.get('q') ?? '';
    return json(await searchOnlineIcons(query));
}