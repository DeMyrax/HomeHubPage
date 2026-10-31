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
        border-radius: 8px;
        background: #f0f0f0;
        text-decoration: none;
        color: inherit;
    }

    .dienst:hover {
        background: #f00000;
    }

    .buchstabe {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #555555;
        color: white;
        font-size: 1.25rem;
        font-weight: bold;
    }
</style>