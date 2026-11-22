<script>
    import { onMount } from 'svelte';

    let theme = $state('auto');

    onMount(() => {
        theme = document.documentElement.dataset.theme ?? 'auto';
    });

    /** @param {string} newTheme */
    function applyTheme(newTheme) {
        theme = newTheme;                                  // update the icon on the button
        document.documentElement.dataset.theme = newTheme; // set <html data-theme="...">, the CSS reacts to it
        localStorage.setItem('theme', newTheme);           // remember the choice for the next visit
    }

    // Order on each click: auto -> light -> dark -> auto
    function cycleTheme() {
        if (theme === 'auto') {
            applyTheme('light');
        } else if (theme === 'light') {
            applyTheme('dark');
        } else {
            applyTheme('auto');
        }
    }
</script>

<!-- aria-label: screen readers announce this instead of just the emoji -->
<button
    class="theme-toggle"
    onclick={cycleTheme}
    title="Switch theme"
    aria-label="Switch theme (current: {theme})"
>
    {#if theme === 'light'}
        ☀️
    {:else if theme === 'dark'}
        🌙
    {:else}
        🌓
    {/if}
</button>

<style>
    .theme-toggle {
        padding: 0.4rem 0.9rem;
        border: 1px solid var(--border);
        border-radius: 999px; /* pill shape */
        background: var(--surface);
        color: inherit;
        font: inherit; /* buttons use their own font by default */
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .theme-toggle:hover {
        background: var(--surface-hover);
    }
</style>