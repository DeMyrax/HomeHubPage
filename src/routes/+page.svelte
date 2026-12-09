<script>
    import ServiceTile from '#lib/components/ServiceTile.svelte';
    import { invalidate } from '$app/navigation';

    // "data" is whatever the load function in +page.server.js returned
    /** @type {import('./$types').PageProps} */
    let { data } = $props();

    // Sort mode on/off. $state, because the page must update when it changes.
    let sorting = $state(false);

    // While this page is open, ask the server for fresh statuses every 30 seconds.
    // $effect runs once the page is shown. The function it returns runs when the page is left.
    $effect(() => {
        const timer = setInterval(() => invalidate('app:status'), 30 * 1000);
        return () => clearInterval(timer);
    });
</script>

{#if data.categories.length === 0}
    <p class="empty">No categories yet. <a href="/categories">Create your first category</a> to get started.</p>
{:else}
    <div class="toolbar">
        <button
            class="sort-toggle"
            class:active={sorting}
            aria-pressed={sorting}
            onclick={() => (sorting = !sorting)}
        >
            {sorting ? '✓ Done' : '⇅ Sort'}
        </button>
    </div>

    {#if sorting}
        <p class="hint">
            Use ◀ ▶ to move services within their category. To reorder categories, go to
            <a href="/categories">Categories</a>.
        </p>
    {/if}
{/if}

<!-- (category.id) is a key: it tells Svelte how to tell the entries apart -->
{#each data.categories as category (category.id)}
    <!-- {@const} creates a helper variable that only exists in this round of the loop -->
    {@const services = data.services.filter((service) => service.category_id === category.id)}

    <h2>{category.name}</h2>
    <div class="grid">
        {#each services as service, index (service.id)}
            <ServiceTile
                {service}
                status={data.statuses[service.id]}
                {sorting}
                isFirst={index === 0}
                isLast={index === services.length - 1}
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

    /* Sort button on the right */
    .toolbar {
        display: flex;
        justify-content: flex-end;
    }

    .sort-toggle {
        padding: 0.4rem 0.9rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface);
        color: inherit;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }

    .sort-toggle:hover {
        background: var(--surface-hover);
    }

    /* Highlighted while sort mode is on */
    .sort-toggle.active {
        border-color: var(--accent);
        background: var(--accent);
        color: white;
    }

    .hint {
        margin: 0.75rem 0 0;
        color: var(--text-muted);
        font-size: 0.9rem;
    }

    
</style>