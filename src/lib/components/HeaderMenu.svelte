<script>
    import ThemeSwitcher from '#lib/components/ThemeSwitcher.svelte';

    // Whether the drop-down is open. $state, because the page must update when it changes.
    let open = $state(false);

    // bind:this below puts the menu's outer <div> in here, once it is on the page
    /** @type {HTMLDivElement | undefined} */
    let menuElement = $state();

    function close() {
        open = false;
    }

    /**
     * Runs on every click anywhere on the page. Closes the menu if the click was outside of it.
     * @param {MouseEvent} event
     */
    function handleWindowClick(event) {
        // event.target is the element that was clicked. contains() checks if it is inside the menu.
        if (open && menuElement && !menuElement.contains(/** @type {Node} */ (event.target))) {
            close();
        }
    }

    /**
     * Runs on every key press. Esc closes the menu.
     * @param {KeyboardEvent} event
     */
    function handleKeydown(event) {
        if (event.key === 'Escape') {
            close();
        }
    }
</script>

<!-- svelte:window listens to events of the whole browser window, not just this component -->
<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="menu" bind:this={menuElement}>
    <!-- aria-expanded tells screen readers whether the menu is open,
         aria-controls which element it opens -->
    <button
        class="menu-button"
        aria-label="Menu"
        title="Menu"
        aria-expanded={open}
        aria-controls="main-menu"
        onclick={() => (open = !open)}
    >
        ⋯
    </button>

    {#if open}
        <div id="main-menu" class="menu-panel">
            <!-- Each link closes the menu, otherwise it would stay open on the next page -->
            <a href="/services/new" onclick={close}>Add service</a>
            <a href="/categories" onclick={close}>Categories</a>
            <!-- "?sort" in the address switches the overview into sort mode -->
            <a href="/?sort" onclick={close}>Sort</a>
            <a href="/backup" onclick={close}>Backup and restore</a>
            <hr />
            <a href="/settings" onclick={close}>Settings</a>

            <ThemeSwitcher />
        </div>
    {/if}
</div>

<style>
    /* Reference point for the drop-down, which is placed relative to this box */
    .menu {
        position: relative;
    }

    /* Round, borderless icon button. Gets a background on hover and while open. */
    .menu-button {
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
        font-size: 1.4rem;
        line-height: 1;
        cursor: pointer;
    }

    .menu-button:hover,
    .menu-button[aria-expanded='true'] {
        background: var(--surface-hover);
    }

    /* The drop-down: right below the button, right edges aligned,
       z-index keeps it above the tiles */
    .menu-panel {
        position: absolute;
        top: calc(100% + 0.5rem);
        right: 0;
        z-index: 10;
        display: flex;
        flex-direction: column;
        min-width: 14rem;
        padding: 0.35rem;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
        box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
    }

    .menu-panel a {
        padding: 0.5rem 0.75rem;
        border-radius: 8px;
        color: inherit;
        text-decoration: none;
    }

    .menu-panel a:hover {
        background: var(--surface-hover);
    }

    /* Thin divider line between the links and the theme switcher */
    hr {
        width: 100%;
        margin: 0.35rem 0;
        border: none;
        border-top: 1px solid var(--border);
    }
</style>