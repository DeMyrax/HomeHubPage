/** @typedef {import('#lib/types.js').Category} Category */
/** @typedef {import('#lib/types.js').Service} Service */

// The search is shared by two components: the search box in the header types into it,
// the overview reads it to filter the tiles. $state also works outside of components,
// in files ending in ".svelte.js": everyone who imports "search" sees the same values
// and updates when they change.
export const search = $state({
    open: false, // whether the search field is shown
    query: '' // what was typed
});

/** Closes the search field and forgets what was typed. */
export function clearSearch() {
    search.open = false;
    search.query = '';
}

/**
 * Whether a service matches the search text, in its name or its URL.
 * @param {Service} service
 * @param {string} text - already in lower case
 */
function matches(service, text) {
    // includes() checks if one text contains another. toLowerCase() ignores upper/lower case.
    return service.name.toLowerCase().includes(text) || service.url.toLowerCase().includes(text);
}

/**
 * Groups the services by category, in display order, keeping only those matching the query.
 * Without a query every category is kept, even empty ones. With a query,
 * categories without any match are left out.
 * @param {Category[]} categories - already in display order
 * @param {Service[]} services - already in display order
 * @param {string} query - what was typed into the search field
 * @returns {{ category: Category, services: Service[] }[]}
 */
export function groupServices(categories, services, query) {
    // trim() removes spaces at the start and end, so " nas " finds "NAS"
    const text = query.trim().toLowerCase();

    const groups = categories.map((category) => ({
        category,
        services: services.filter(
            (service) => service.category_id === category.id && (text === '' || matches(service, text))
        )
    }));

    return text === '' ? groups : groups.filter((group) => group.services.length > 0);
}