<script>
    import ServiceTile from '#lib/components/ServiceTile.svelte';

    // Placeholder data, will be moved to the database later
    const services = [
        { name: 'Nasgul', url: 'http://192.168.0.10:8080', category: 'Zentral' },
        { name: 'Portainer01', url: 'http://192.168.0.11:8080', category: 'Zentral', icon: '/icons/portainer.svg' },
        { name: 'Adguard Home', url: 'http://192.168.0.12:8080', category: 'Zentral', icon: '/icons/adguard-home.svg' },
        { name: 'Speedtest', url: 'http://192.168.0.13:8080', category: 'Kleine Dienste' },
    ];

    const categories = ['Zentral', 'Kleine Dienste'];
</script>

{#each categories as category}
    <h2>{category}</h2>
    <div class="grid">
        {#each services.filter((service) => service.category === category) as service}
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
</style>