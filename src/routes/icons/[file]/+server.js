import { error } from '@sveltejs/kit';
import { readIcon } from '#lib/server/icons.js';

// Sends one icon file from data/icons to the browser, e.g. for /icons/portainer.svg
/** @type {import('./$types').RequestHandler} */
export function GET({ params }) {
    const icon = readIcon(params.file);
    if (!icon) {
        error(404, 'Icon not found');
    }

    return new Response(icon.data, {
        headers: {
            'Content-Type': icon.type,
            // Browsers may keep the icon for a day instead of asking again every time
            'Cache-Control': 'public, max-age=86400',
            // Safety for SVG files: if an icon is opened directly, no scripts inside it may run
            'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
            // The browser must trust the Content-Type above instead of guessing
            'X-Content-Type-Options': 'nosniff'
        }
    });
}