<script>
    const dienste = [
        {name: 'Nasgul', url:'http://192.168.0.10:8080', kategorie: 'Zentral' },
        {name: 'Portainer01', url:'http://192.168.0.11:8080', kategorie: 'Zentral' },
        {name: 'Adguard Home', url:'http://192.168.0.12:8080', kategorie: 'Zentral' },
        {name: 'Speedtest', url:'http://192.168.0.13:8080', kategorie: 'Kleine Dienste' },
    ];

    const kategorien = ['Zentral','Kleine Dienste' 
    ];

</script>

<div class="kachel">
{#each kategorien as kategorie}
<h2>{kategorie}</h2>
    {#each dienste.filter((dienst) => dienst.kategorie === kategorie) as dienst}
        <div class="dienst">
            <p>{dienst.name} Link: <a target="_blank" href={dienst.url}>Link</a> Kategorie: {dienst.kategorie}</p>
        </div>
    {/each}
{/each}
</div>

<style>
    .kachel {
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