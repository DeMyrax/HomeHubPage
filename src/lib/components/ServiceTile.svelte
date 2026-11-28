<script>
    /** @type {{ service: import('#lib/types.js').Service }} */
    let { service } = $props();
</script>

<!-- Wrapper, because a link (the edit button) must not be placed inside another link -->
<div class="tile-wrapper">
    <a class="tile" href={service.url} target="_blank">
        {#if service.icon}
            <img src={service.icon} alt={service.name} width="40" height="40" />
        {:else}
            <span class="initial">{service.name[0]}</span>
        {/if}
        <span>{service.name}</span>
    </a>

    <a
        class="edit"
        href="/services/{service.id}/edit"
        title="Edit {service.name}"
        aria-label="Edit {service.name}"
    >
        ✎
    </a>
</div>

<style>
    /* Reference point for the edit button; lifts tile and button together */
    .tile-wrapper {
        position: relative;
        transition: transform 0.15s ease;
    }

    .tile-wrapper:hover {
        transform: translateY(-3px);
    }

    .tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        height: 100%; /* all tiles in a row stay the same height */
        padding: 1rem;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
        text-decoration: none;
        color: inherit;
        text-align: center;
        transition: box-shadow 0.15s ease, background 0.15s ease;
    }

    .tile-wrapper:hover .tile {
        background: var(--surface-hover);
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

    /* Small round button in the top right corner, hidden until hover */
    .edit {
        position: absolute;
        top: 0.35rem;
        right: 0.35rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        border-radius: 50%;
        color: var(--text-muted);
        text-decoration: none;
        opacity: 0;
        transition: opacity 0.15s ease, background 0.15s ease;
    }

    /* Visible on hover, and when reached with the Tab key */
    .tile-wrapper:hover .edit,
    .edit:focus-visible {
        opacity: 1;
    }

    .edit:hover {
        background: var(--border);
        color: var(--text);
    }

    /* Touch devices have no hover, so keep the button slightly visible there */
    @media (hover: none) {
        .edit {
            opacity: 0.7;
        }
    }
</style>