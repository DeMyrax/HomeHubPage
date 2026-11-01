<script>
    import DienstKachel from '#lib/components/DienstKachel.svelte';

    const dienste = [
        { name: 'Nasgul', url: 'http://192.168.0.10:8080', kategorie: 'Zentral' },
        { name: 'Portainer01', url: 'http://192.168.0.11:8080', kategorie: 'Zentral', icon: '/icons/portainer.svg' },
        { name: 'Adguard Home', url: 'http://192.168.0.12:8080', kategorie: 'Zentral', icon: '/icons/adguard-home.svg' },
        { name: 'Speedtest', url: 'http://192.168.0.13:8080', kategorie: 'Kleine Dienste' },
    ];

    const kategorien = ['Zentral', 'Kleine Dienste'];
</script>

{#each kategorien as kategorie}
    <h2>{kategorie}</h2>
    <div class="raster">
        {#each dienste.filter((dienst) => dienst.kategorie === kategorie) as dienst}
            <DienstKachel {dienst} />
        {/each}
    </div>
{/each}

<style>
    /* Kategorie-Überschrift: klein, gedimmt, Großbuchstaben mit etwas Buchstabenabstand */
    h2 {
        margin: 2rem 0 0.75rem;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-gedimmt);
    }

    .raster {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }
</style>