<script>
    import { onMount } from 'svelte';

    // The three choices. "auto" follows the setting of the device.
    const themes = [
        { value: 'auto', label: 'Auto' },
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' }
    ];

    let theme = $state('auto');

    // app.html already set <html data-theme="..."> from the saved choice. Read it once shown.
    onMount(() => {
        theme = document.documentElement.dataset.theme ?? 'auto';
    });

    /** @param {string} newTheme */
    function applyTheme(newTheme) {
        theme = newTheme;                                  // highlight the chosen button
        document.documentElement.dataset.theme = newTheme; // set <html data-theme="...">, the CSS reacts to it
        localStorage.setItem('theme', newTheme);           // remember the choice for the next visit
    }
</script>

<!-- role="group" + aria-label: screen readers announce the three buttons as one "Theme" group -->
<div class="theme-switcher" role="group" aria-label="Theme">
    <span class="label">Theme</span>

    <div class="options">
        {#each themes as option (option.value)}
            <!-- aria-pressed: tells screen readers which button is currently selected -->
            <button
                class:active={theme === option.value}
                aria-pressed={theme === option.value}
                onclick={() => applyTheme(option.value)}
            >
                {option.label}
            </button>
        {/each}
    </div>
</div>

<style>
    /* Label on the left, the three buttons on the right */
    .theme-switcher {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.4rem 0.4rem 0.4rem 0.75rem;
    }

    /* The three buttons sit together in one rounded box */
    .options {
        display: flex;
        padding: 0.15rem;
        border-radius: 8px;
        background: var(--bg);
    }

    button {
        padding: 0.25rem 0.55rem;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: var(--text-muted);
        font: inherit;
        font-size: 0.85rem;
        cursor: pointer;
    }

    button:hover {
        color: var(--text);
    }

    /* The chosen theme looks like a raised tab */
    button.active {
        background: var(--surface);
        color: var(--text);
        box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
    }
</style>