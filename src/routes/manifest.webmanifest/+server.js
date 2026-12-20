import { json } from '@sveltejs/kit';
import { getTitle } from '#lib/server/settings.js';

// The web app manifest: tells the browser how HomeHub looks and behaves when it is
// installed as an app. Generated here instead of a fixed file in "static",
// so the app name follows the dashboard title from the settings.
/** @type {import('./$types').RequestHandler} */
export function GET() {
    const title = getTitle();

    return json(
        {
            id: '/', // stays the same, so the browser always recognises it as the same app
            name: title,
            short_name: title, // shown below the icon; the phone shortens it if too long
            description: 'Dashboard for the services in the home network',
            start_url: '/', // the page that opens when the app is started
            scope: '/', // everything below this address belongs to the app
            display: 'standalone', // own window, without address bar and browser tabs
            background_color: '#f4f5f7', // splash screen while the app starts (Android)
            theme_color: '#f4f5f7', // colour of the status bar / title bar
            icons: [
                // "any": rounded icon with transparent corners, e.g. when installed on a computer
                { src: '/app-icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                { src: '/app-icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                // "maskable": full square, Android cuts it into the shape of the home screen
                {
                    src: '/app-icons/icon-maskable-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable'
                }
            ]
        },
        // The official file type of a manifest (json() would send "application/json")
        { headers: { 'Content-Type': 'application/manifest+json' } }
    );
}