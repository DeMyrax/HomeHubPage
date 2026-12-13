<script>
    import ServiceTile from '#lib/components/ServiceTile.svelte';
    import { invalidate } from '$app/navigation';
    import { page } from '$app/state';
    import { search, groupServices } from '#lib/search.svelte.js';

    // "data" is whatever the load function in +page.server.js returned
    /** @type {import('./$types').PageProps} */
    let { data } = $props();

    // Sort mode is on while the address ends with "?sort" (the menu links there).
    // page.url is the current address. $derived updates "sorting" whenever it changes.
    let sorting = $derived(page.url.searchParams.has('sort'));

    // Categories with their services, filtered by the search. In sort mode the search is
    // ignored, so ◀ ▶ always see every neighbour. Recalculated whenever one of the inputs changes.
    let groups = $derived(groupServices(data.categories, data.services, sorting ? '' : search.query));

    // Something was typed, but nothing matches
    let noMatches = $derived(!sorting && search.query.trim() !== '' && groups.length === 0);

    // While this page is open, ask the server for fresh statuses every 30 seconds.
    // $effect runs once the page is shown. The function it returns runs when the page is left.
    $effect(() => {
        const timer = setInterval(() => invalidate('app:status'), 30 * 1000);
        return () => clearInterval(timer);
    });
</script>

{#if data.categories.length === 0}
    <p class="empty">No categories yet. <a href="/categories">Create your first category</a> to get started.</p>
{/if}

{#if sorting}
    <!-- Only visible in sort mode. "Done" goes back to the plain address, which ends sort mode. -->
    <div class="sort-bar">
        <p>
            Use ◀ ▶ to move services within their category. To reorder categories, go to
            <a href="/categories">Categories</a>.
        </p>
        <a class="done" href="/">✓ Done</a>
    </div>
{/if}

{#if noMatches}
    <p class="empty">No services match "{search.query}".</p>
{/if}

<!-- (group.category.id) is a key: it tells Svelte how to tell the entries apart -->
{#each groups as group (group.category.id)}
    <h2>{group.category.name}</h2>
    <div class="grid">
        {#each group.services as service, index (service.id)}
            <ServiceTile
                {service}
                status={data.statuses[service.id]}
                links={data.links[service.id] ?? []}
                {sorting}
                isFirst={index === 0}
                isLast={index === group.services.length - 1}
            />
        {/each}
    </div>
{/each}

<style>
    /* Category heading: small, muted, uppercase with some letter spacing */
    h2 {
        margin: 2rem 0 0.75rem;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-muted);
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }

    .empty {
        color: var(--text-muted);
    }

    /* Hint and "Done" side by side, wraps on narrow screens */
    .sort-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        border: 1px dashed var(--accent);
        border-radius: 12px;
    }

    .sort-bar p {
        margin: 0;
        color: var(--text-muted);
        font-size: 0.9rem;
    }

    .done {
        padding: 0.4rem 0.9rem;
        border-radius: 999px;
        background: var(--accent);
        color: white;
        text-decoration: none;
        font-weight: 600;
    }

</style>