<script>
    import { enhance } from '$app/forms';

    /**
     * @type {{
     *   service: import('#lib/types.js').Service,
     *   status?: import('#lib/types.js').ServiceStatus,
     *   sorting?: boolean,
     *   isFirst?: boolean,
     *   isLast?: boolean
     * }}
     */
    // "= false" is the default value when the prop is not passed.
    // status: result of the last check, undefined = not checked (yet)
    let { service, status, sorting = false, isFirst = false, isLast = false } = $props();

    // Text for the tooltip and for screen readers.
    // $derived.by takes a function and runs it again whenever service or status change.
    let statusLabel = $derived.by(() => {
        if (service.status_mode === 'off') return ''; // link only, nothing to say
        if (service.status_mode === 'maintenance') return 'Maintenance: not available';
        if (status === undefined) return 'Not checked yet';
        if (!status.online) return 'Offline';
        // A very fast answer is rounded down to 0, "< 1 ms" reads better than "0 ms"
        return status.responseTime === 0 ? 'Online · < 1 ms' : `Online · ${status.responseTime} ms`;
    });
</script>

<!-- Wrapper, because a link (the edit button) must not be placed inside another link.
     class:sorting adds the class "sorting" while sort mode is on. -->
<div class="tile-wrapper" class:sorting class:maintenance={service.status_mode === 'maintenance'}>
    <!-- title: tooltip when hovering the tile. "|| undefined" leaves it out completely if empty. -->
    <a class="tile" href={service.url} target="_blank" title={statusLabel || undefined}>
        {#if service.icon}
            <img src={service.icon} alt={service.name} width="40" height="40" />
        {:else}
            <span class="initial">{service.name[0]}</span>
        {/if}
        <span>{service.name}</span>

        <!-- Bottom right corner: dot, wrench, or nothing, depending on the status check setting -->
        {#if service.status_mode === 'on'}
            <!-- Green, red, or grey (not checked yet). "?." gives undefined if status is missing. -->
            <span
                class="status-dot"
                class:online={status?.online === true}
                class:offline={status?.online === false}
                role="img"
                aria-label={statusLabel}
            ></span>
        {:else if service.status_mode === 'maintenance'}
            <!-- Wrench icon from Tabler Icons (MIT license). currentColor = same color as the text. -->
            <svg
                class="maintenance-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                role="img"
                aria-label={statusLabel}
            >
                <path d="M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5" />
            </svg>
        {/if}
        <!-- "off": no status at all, the tile is just a link -->
    </a>

    {#if sorting}
        <!-- One form, two buttons: only the clicked button sends its "direction".
        "?sort&/move": after the action, SvelteKit goes to this address minus "/move",
        i.e. "/?sort", so sort mode stays on. With just "?/move" it would land on "/". -->
        <form method="POST" action="?sort&/move" use:enhance>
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

        /* Maintenance: only the tile is faded, the edit button stays fully visible */
    .maintenance .tile {
        opacity: 0.5;
    }

    /* Same corner as the status dot, a little bigger so the shape is recognisable */
    .maintenance-icon {
        position: absolute;
        right: 0.45rem;
        bottom: 0.45rem;
        width: 0.9rem;
        height: 0.9rem;
        color: var(--text-muted);
    }
</style>