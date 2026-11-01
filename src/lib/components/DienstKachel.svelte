<script>
    /** @type {{ dienst: { name: string, url: string, kategorie: string, icon?: string } }} */
    let { dienst } = $props();
</script>

<a class="dienst" href={dienst.url} target="_blank">
    {#if dienst.icon}
        <img src={dienst.icon} alt={dienst.name} width="40" height="40" />
    {:else}
        <span class="buchstabe">{dienst.name[0]}</span>
    {/if}
    <span>{dienst.name}</span>
</a>

<style>
    .dienst {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        border: 1px solid var(--rand);
        border-radius: 12px;
        background: var(--kachel);
        text-decoration: none;
        color: inherit;
        /* Lange Namen mittig umbrechen statt linksbündig */
        text-align: center;
        /* Sanfte Animation für Anheben, Schatten und Farbe */
        transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }

    .dienst:hover {
        background: var(--kachel-hover);
        transform: translateY(-3px);
        box-shadow: 0 6px 16px rgb(0 0 0 / 0.15);
    }

    .buchstabe {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--akzent);
        color: white;
        font-size: 1.25rem;
        font-weight: bold;
    }
</style>