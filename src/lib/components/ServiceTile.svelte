<script>
    /** @type {{ service: { name: string, url: string, category: string, icon?: string } }} */
    let { service } = $props();
</script>

<a class="tile" href={service.url} target="_blank">
    {#if service.icon}
        <img src={service.icon} alt={service.name} width="40" height="40" />
    {:else}
        <span class="initial">{service.name[0]}</span>
    {/if}
    <span>{service.name}</span>
</a>

<style>
    .tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
        text-decoration: none;
        color: inherit;
        text-align: center;
        transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }

    .tile:hover {
        background: var(--surface-hover);
        transform: translateY(-3px);
        box-shadow: 0 6px 16px rgb(0 0 0 / 0.15);
    }

    .initial {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--accent);
        color: white;
        font-size: 1.25rem;
        font-weight: bold;
    }
</style>