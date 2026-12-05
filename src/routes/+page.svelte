<script>
    import ServiceTile from '#lib/components/ServiceTile.svelte';

    // "data" is whatever the load function in +page.server.js returned
    /** @type {import('./$types').PageProps} */
    let { data } = $props();
</script>

{#if data.categories.length === 0}
    <p class="empty">No categories yet. <a href="/categories">Create your first category</a> to get started.</p>
{/if}

<!-- (category.id) is a key: it tells Svelte how to tell the entries apart -->
{#each data.categories as category (category.id)}
    <h2>{category.name}</h2>
    <div class="grid">
        {#each data.services.filter((service) => service.category_id === category.id) as service (service.id)}
            <ServiceTile {service} />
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
</style>