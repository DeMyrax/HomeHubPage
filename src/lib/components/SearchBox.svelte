<script>
    import { tick } from 'svelte';
    import { page } from '$app/state';
    import { search, clearSearch, groupServices } from '#lib/search.svelte.js';

    // The search field and the outer box, filled in by bind:this below
    /** @type {HTMLInputElement | undefined} */
    let input = $state();
    /** @type {HTMLDivElement | undefined} */
    let searchElement = $state();

    // The returned function runs when this component disappears (other page, sort mode).
    // Then the search is cleared, so the overview is not still filtered when you come back.
    $effect(() => {
        return () => clearSearch();
    });

    /**
     * Shows the search field and puts the cursor into it.
     * @param {string} [firstCharacter] - the key that was pressed to open it, if any
     */
    async function openSearch(firstCharacter = '') {
        search.open = true;
        search.query = firstCharacter;
        // Svelte updates the page a moment later. tick() waits until the field really exists.
        await tick();
        input?.focus();
    }

    /** The magnifying glass: opens the search, or closes it if it is open. */
    function toggleSearch() {
        if (search.open) {
            clearSearch();
        } else {
            openSearch();
        }
    }

    /**
     * Runs on every key press on the page. Typing a character opens the search with it.
     * @param {KeyboardEvent} event
     */
    function handleWindowKeydown(event) {
        if (search.open) return;

        // Only single characters (letters, digits, ...). Not the space bar (it scrolls the page),
        // not special keys like "Enter" or "ArrowDown", not shortcuts like Ctrl+C.
        if (event.key.length !== 1 || event.key === ' ') return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;

        // Don't take keys away from form fields. closest() also finds a field around the target.
        const target = /** @type {HTMLElement} */ (event.target);
        if (target.closest('input, textarea, select, [contenteditable]')) return;

        // Stop the browser from doing anything else with this key, it goes into the search
        event.preventDefault();
        openSearch(event.key);
    }

    /**
     * Esc closes the search, Enter opens the first matching service.
     * @param {KeyboardEvent} event
     */
    function handleInputKeydown(event) {
        if (event.key === 'Escape') {
            clearSearch();
        } else if (event.key === 'Enter') {
            // page.data is the data of the current page, here the overview's categories and services.
            // Same function as the overview uses, so "first" is the first tile you see.
            const groups = groupServices(page.data.categories, page.data.services, search.query);
            const first = groups[0]?.services[0];
            if (first) {
                // Opens in a new tab, like a click on the tile
                window.open(first.url, '_blank', 'noopener');
            }
        }
    }

    /**
     * Clicking somewhere else closes the search, but only if nothing was typed.
     * Otherwise the filter would disappear while you click on a tile.
     * @param {MouseEvent} event
     */
    function handleWindowClick(event) {
        const outside = searchElement && !searchElement.contains(/** @type {Node} */ (event.target));
        if (search.open && search.query === '' && outside) {
            clearSearch();
        }
    }
</script>

<svelte:window onkeydown={handleWindowKeydown} onclick={handleWindowClick} />

<div class="search" bind:this={searchElement}>
    {#if search.open}
        <!-- bind:value connects the field and search.query in both directions -->
        <input
            bind:this={input}
            bind:value={search.query}
            type="search"
            placeholder="Filter services"
            aria-label="Filter services"
            autocomplete="off"
            onkeydown={handleInputKeydown}
        />
    {/if}

    <button
        class="search-button"
        aria-label="Search"
        title="Search (or just start typing)"
        aria-expanded={search.open}
        onclick={toggleSearch}
    >
        <!-- Magnifying glass from Tabler Icons (MIT license) -->
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
            <path d="M21 21l-6 -6" />
        </svg>
    </button>
</div>

<style>
    /* Field and button side by side. min-width: 0 lets the field shrink (see the layout). */
    .search {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        min-width: 0;
    }

    /* 14rem wide if there is room, otherwise it shrinks to fit next to the title */
    input {
        width: 14rem;
        min-width: 0;
        padding: 0.4rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface);
        color: var(--text);
        font: inherit;
        font-size: 0.95rem;
    }

    input:focus {
        outline: 2px solid var(--accent);
        outline-offset: 1px;
    }

    /* Same round icon button as the ⋯ menu */
    .search-button {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;
    }

    .search-button:hover,
    .search-button[aria-expanded='true'] {
        background: var(--surface-hover);
    }

    .search-button svg {
        width: 1.2rem;
        height: 1.2rem;
    }
</style>