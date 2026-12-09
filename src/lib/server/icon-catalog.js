import { iconExists, storeIcon } from './icons.js';

// The online icon collection (https://github.com/homarr-labs/dashboard-icons), served by the jsDelivr CDN
const CDN_BASE = 'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons';

const CATALOG_MAX_AGE = 24 * 60 * 60 * 1000; // keep the list of icons for one day (in milliseconds)
const TIMEOUT = 5000; // give up after 5 seconds, e.g. when the server has no internet
const MAX_RESULTS = 48;
const MAX_DOWNLOAD_SIZE = 512 * 1024; // same limit as for uploads

/**
 * The list of all icons in the collection, kept in memory after the first download.
 * Key: icon name ("docker"), value: its file name ("docker.svg").
 * @type {Map<string, string> | null}
 */
let catalog = null;
let catalogLoadedAt = 0;

/**
 * Returns the list of all online icons. Downloads it at most once a day.
 * Throws an error if the collection can't be reached and there is no older copy.
 * @returns {Promise<Map<string, string>>}
 */
async function getCatalog() {
    const isFresh = catalog !== null && Date.now() - catalogLoadedAt < CATALOG_MAX_AGE;
    if (catalog && isFresh) {
        return catalog;
    }

    try {
        // tree.json lists all files of the collection: { "svg": [...], "png": [...], ... }
        const response = await fetch(`${CDN_BASE}/tree.json`, { signal: AbortSignal.timeout(TIMEOUT) });
        if (!response.ok) {
            throw new Error(`Icon collection answered with status ${response.status}`);
        }
        const tree = await response.json();

        // SVG is preferred (sharp at every size). Icons that only exist as PNG are added too.
        /** @type {Map<string, string>} */
        const newCatalog = new Map();
        for (const file of [...tree.svg, ...tree.png]) {
            const name = file.replace(/\.[a-z]+$/, '');
            if (!newCatalog.has(name)) {
                newCatalog.set(name, file);
            }
        }

        catalog = newCatalog;
        catalogLoadedAt = Date.now();
        return catalog;
    } catch (error) {
        // No connection right now? An older list is better than none.
        if (catalog) {
            return catalog;
        }
        throw error;
    }
}

/**
 * Searches the online collection by name.
 * @param {string} query - e.g. "docker"
 * @returns {Promise<{ online: boolean, icons: { name: string, file: string, preview: string }[] }>}
 *   online: false if the collection could not be reached
 */
export async function searchOnlineIcons(query) {
    const search = query.trim().toLowerCase();
    if (search.length < 2) {
        return { online: true, icons: [] };
    }

    let names;
    try {
        names = [...(await getCatalog()).keys()];
    } catch {
        return { online: false, icons: [] };
    }

    const icons = names
        .filter((name) => name.includes(search))
        // Best matches first: names that start with the search, then shorter names
        .sort((a, b) => Number(b.startsWith(search)) - Number(a.startsWith(search)) || a.length - b.length)
        .slice(0, MAX_RESULTS)
        .map((name) => {
            const file = /** @type {string} */ (catalog?.get(name));
            const folder = file.endsWith('.svg') ? 'svg' : 'png';
            return { name, file, preview: `${CDN_BASE}/${folder}/${file}` };
        });

    return { online: true, icons };
}

/**
 * Downloads one icon from the collection into data/icons (if it isn't there yet).
 * @param {string} file - file name from the search results, e.g. "frigate-light.svg"
 * @returns {Promise<{ icon: import('#lib/types.js').Icon | null, error: string | null }>}
 */
export async function downloadOnlineIcon(file) {
    const name = file.replace(/\.[a-z]+$/, '');

    // Already downloaded earlier? Then just use it.
    if (iconExists(`/icons/${file}`)) {
        return { icon: { name, url: `/icons/${file}` }, error: null };
    }

    try {
        // Only files that really are in the collection, so this can't be used to fetch anything else
        const catalogFile = (await getCatalog()).get(name);
        if (catalogFile !== file) {
            return { icon: null, error: 'This icon is not part of the collection.' };
        }

        const folder = file.endsWith('.svg') ? 'svg' : 'png';
        const response = await fetch(`${CDN_BASE}/${folder}/${file}`, { signal: AbortSignal.timeout(TIMEOUT) });
        if (!response.ok) {
            return { icon: null, error: 'The icon could not be downloaded.' };
        }

        const data = new Uint8Array(await response.arrayBuffer());
        if (data.length > MAX_DOWNLOAD_SIZE) {
            return { icon: null, error: 'The icon file is too large.' };
        }

        return { icon: storeIcon(file, data), error: null };
    } catch {
        return { icon: null, error: 'The online collection can not be reached right now.' };
    }
}