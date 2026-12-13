<script module>
    // "module" = this part runs once for the component, not once per tile.
    // So all tiles share this one value: the id of the service whose info window is open,
    // or null if none is. That way only one info window can be open at a time.
    /** @type {number | null} */
    let openInfoId = $state(null);
</script>

<script>
    import { enhance } from '$app/forms';
    import { tick } from 'svelte';
    import ServiceInfo from '#lib/components/ServiceInfo.svelte';

    /**
     * @type {{
     *   service: import('#lib/types.js').Service,
     *   status?: import('#lib/types.js').ServiceStatus,
     *   links?: import('#lib/types.js').ServiceLink[],
     *   sorting?: boolean,
     *   isFirst?: boolean,
     *   isLast?: boolean
     * }}
     */
    // "= false" is the default value when the prop is not passed.
    // status: result of the last check, undefined = not checked (yet)
    let { service, status, links = [], sorting = false, isFirst = false, isLast = false } = $props();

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

    // Whether THIS tile's info window is the open one
    let infoOpen = $derived(openInfoId === service.id);

    // true = the window is aligned to the right edge of the tile instead of the left one
    let alignRight = $state(false);

    // Filled in by bind:this below
    /** @type {HTMLDivElement | undefined} */
    let wrapper = $state();
    /** @type {HTMLDivElement | undefined} */
    let panel = $state();

    /** The ⓘ button: opens this tile's info window (closing any other), or closes it. */
    async function toggleInfo() {
        if (infoOpen) {
            openInfoId = null;
            return;
        }

        alignRight = false;
        openInfoId = service.id;

        // Wait until the window is on the page, then measure it. getBoundingClientRect()
        // returns its position on the screen. If it sticks out on the right, flip it.
        await tick();
        if (panel && panel.getBoundingClientRect().right > document.documentElement.clientWidth - 8) {
            alignRight = true;
        }
    }

    /**
     * Clicking anywhere outside this tile closes its info window (same idea as the ⋯ menu).
     * @param {MouseEvent} event
     */
    function handleWindowClick(event) {
        if (infoOpen && wrapper && !wrapper.contains(/** @type {Node} */ (event.target))) {
            openInfoId = null;
        }
    }

    /** @param {KeyboardEvent} event */
    function handleKeydown(event) {
        if (infoOpen && event.key === 'Escape') {
            openInfoId = null;
        }
    }

    // If the tile disappears while its window is open (search, sort mode, other page),
    // close the window. Otherwise it would pop up again when the tile comes back.
    $effect(() => {
        return () => {
            if (openInfoId === service.id) {
                openInfoId = null;
            }
        };
    });
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<!-- Wrapper, because a link (the edit button) must not be placed inside another link.
     class:sorting adds the class "sorting" while sort mode is on. -->
<div
    class="tile-wrapper"
    class:sorting
    class:maintenance={service.status_mode === 'maintenance'}
    class:info-open={infoOpen}
    bind:this={wrapper}
>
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
        <!-- Top left: opens the info window. aria-expanded / aria-controls as in the ⋯ menu. -->
        <button
            class="corner-button info"
            title="Info"
            aria-label="Info about {service.name}"
            aria-expanded={infoOpen}
            aria-controls="info-{service.id}"
            onclick={toggleInfo}
        >
            <!-- Info icon from Tabler Icons (MIT license) -->
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
                <path d="M12 9h.01" />
                <path d="M11 12h1v4h1" />
            </svg>
        </button>

        <!-- Top right: edit. Hidden on touch devices, the info window has an edit link instead. -->
        <a
            class="corner-button edit"
            href="/services/{service.id}/edit"
            title="Edit {service.name}"
            aria-label="Edit {service.name}"
        >
            ✎
        </a>

        {#if infoOpen}
            <div id="info-{service.id}" class="info-panel" class:align-right={alignRight} bind:this={panel}>
                <ServiceInfo {service} {status} {statusLabel} {links} />
            </div>
        {/if}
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

    /* An open info window must lie above the tiles that come after it on the page */
    .info-open {
        z-index: 20;
    }

    /* Small round buttons in the top corners, hidden until hover */
    .corner-button {
        position: absolute;
        top: 0.35rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--text-muted);
        text-decoration: none;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.15s ease, background 0.15s ease;
    }

    .info {
        left: 0.35rem;
    }

    .info svg {
        width: 1.1rem;
        height: 1.1rem;
    }

    .edit {
        right: 0.35rem;
    }

    /* Visible on hover, when reached with the Tab key, and ⓘ while its window is open */
    .tile-wrapper:hover .corner-button,
    .corner-button:focus-visible,
    .info-open .info {
        opacity: 1;
    }

    .corner-button:hover {
        background: var(--border);
        color: var(--text);
    }

    /* Touch devices have no hover: ⓘ stays slightly visible, ✎ is hidden
       (editing goes through the info window there) */
    @media (hover: none) {
        .info {
            opacity: 0.7;
        }

        .edit {
            display: none;
        }
    }

    /* The info window: below the tile, left edges aligned (or right edges, see alignRight).
       At most as wide as the screen minus some space, so it fits on small phones. */
    .info-panel {
        position: absolute;
        top: calc(100% + 0.5rem);
        left: 0;
        width: min(17rem, calc(100vw - 2rem));
        padding: 0.85rem 1rem;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
        box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
        text-align: left;
        cursor: auto;
    }

    .info-panel.align-right {
        left: auto;
        right: 0;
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