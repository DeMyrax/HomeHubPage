<script>
    const dienste = [
        { name: 'Nasgul', url: 'http://192.168.0.10:8080', kategorie: 'Zentral' },
        { name: 'Portainer01', url: 'http://192.168.0.11:8080', kategorie: 'Zentral' },
        { name: 'Adguard Home', url: 'http://192.168.0.12:8080', kategorie: 'Zentral' },
        { name: 'Speedtest', url: 'http://192.168.0.13:8080', kategorie: 'Kleine Dienste' },
    ];

    const kategorien = ['Zentral', 'Kleine Dienste'];
</script>

{#each kategorien as kategorie}
    <h2>{kategorie}</h2>
    <div class="raster">
        {#each dienste.filter((dienst) => dienst.kategorie === kategorie) as dienst}
            <a class="dienst" href={dienst.url} target="_blank">{dienst.name}</a>
        {/each}
    </div>
{/each}

<style>
    .raster {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }

    .dienst {
        padding: 1rem;
        border-radius: 8px;
        background: #f0f0f0;
        text-decoration: none;
        color: inherit;
    }

    .dienst:hover {
        background: #f00000;
    }
</style>