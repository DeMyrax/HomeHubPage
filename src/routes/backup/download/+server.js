import { createBackup } from '#lib/server/backup.js';

// A +server.js file answers a request directly, without a page. Here: GET /backup/download
/** @type {import('./$types').RequestHandler} */
export function GET() {
    const zip = createBackup();

    // Today's date for the file name, e.g. "2026-12-13" (toISOString gives "2026-12-13T20:15:00.000Z")
    const date = new Date().toISOString().slice(0, 10);

    return new Response(new Uint8Array(zip), {
        headers: {
            'Content-Type': 'application/zip',
            // "attachment" tells the browser to save the file instead of showing it
            'Content-Disposition': `attachment; filename="homehub-backup-${date}.zip"`
        }
    });
}