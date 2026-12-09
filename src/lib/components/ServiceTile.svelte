<script>
    import { enhance } from '$app/forms';

    /**
     * @type {{
     *   service: import('#lib/types.js').Service,
     *   status?: boolean,
     *   sorting?: boolean,
     *   isFirst?: boolean,
     *   isLast?: boolean
     * }}
     */
    // "= false" is the default value when the prop is not passed.
    // status: true = online, false = offline, undefined = not checked yet
    let { service, status, sorting = false, isFirst = false, isLast = false } = $props();
</script>

<!-- Wrapper, because a link (the edit button) must not be placed inside another link.
     class:sorting adds the class "sorting" while sort mode is on. -->
<div class="tile-wrapper" class:sorting>
    <a class="tile" href={service.url} target="_blank">
        {#if service.icon}
            <img src={service.icon} alt={service.name} width="40" height="40" />
        {:else}
            <span class="initial">{service.name[0]}</span>
        {/if}
        <span>{service.name}</span>
         <!-- Small dot in the bottom right corner: green, red, or grey (not checked yet) -->
        <span
            class="status-dot"
            class:online={status === true}
            class:offline={status === false}
            role="img"
            aria-label={status === undefined ? 'Not checked yet' : status ? 'Online' : 'Offline'}
            title={status === undefined ? 'Not checked yet' : status ? 'Online' : 'Offline'}
        ></span>
    </a>

    {#if sorting}
        <!-- One form, two buttons: only the clicked button sends its "direction" -->
        <form method="POST" action="?/move" use:enhance>
            <input type="hidden" name="id" value={service.id} />
            <button
                class="move move-left"
                name="direction"
                value="-1"
                disabled={isFirst}
                aria-label="Move {service.name} left"
            >
                ◀
            </button>
            <button
                class="move move-right"
                name="direction"
                value="1"
                disabled={isLast}
                aria-label="Move {service.name} right"
            >
                ▶
            </button>
        </form>
    {:else}
        <a
            class="edit"
            href="/services/{service.id}/edit"
            title="Edit {service.name}"
            aria-label="Edit {service.name}"
        >
            ✎
        </a>
    {/if}
</div>

<style>
    /* Reference point for the corner buttons; lifts tile and buttons together */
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

    /* Sort mode: dashed accent border, and the tile itself can't be clicked */
    .sorting .tile {
        border-style: dashed;
        border-color: var(--accent);
        pointer-events: none;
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

    /* Arrow buttons in the top corners, only in sort mode */
    .move {
        position: absolute;
        top: 0.35rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        padding: 0;
        border: 1px solid var(--border);
        border-radius: 50%;
        background: var(--surface);
        color: inherit;
        font-size: 0.7rem;
        cursor: pointer;
    }

    .move-left {
        left: 0.35rem;
    }

    .move-right {
        right: 0.35rem;
    }

    .move:hover:not(:disabled) {
        border-color: var(--accent);
        background: var(--accent);
        color: white;
    }

    /* First tile can't go left, last can't go right */
    .move:disabled {
        opacity: 0.3;
        cursor: default;
    }

    /* Status dot in the bottom right corner. Grey until the first check. */
    .status-dot {
        position: absolute;
        right: 0.6rem;
        bottom: 0.6rem;
        width: 0.6rem;
        height: 0.6rem;
        border-radius: 50%;
        background: var(--text-muted);
        opacity: 0.5;
        box-shadow: 0 0 0 2px var(--surface); /* thin ring, so the dot stands out */
    }

    .status-dot.online {
        background: #22c55e;
        opacity: 1;
    }

    .status-dot.offline {
        background: #ef4444;
        opacity: 1;
    }
</style>