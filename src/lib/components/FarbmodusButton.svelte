<script>
    import { onMount } from 'svelte';

    let modus = $state('auto');

    onMount(() => {
        modus = document.documentElement.dataset.theme ?? 'auto';
    });

    /** @param {string} neu */
    function anwenden(neu) {
        modus = neu;                                  // Anzeige im Knopf aktualisieren
        document.documentElement.dataset.theme = neu; // <html data-theme="..."> setzen, das CSS reagiert darauf
        localStorage.setItem('farbmodus', neu);       // im Browser merken, für das nächste Laden
    }

    // Reihenfolge beim Klicken: auto -> hell -> dunkel -> auto
    function umschalten() {
        if (modus === 'auto') {
            anwenden('hell');
        } else if (modus === 'hell') {
            anwenden('dunkel');
        } else {
            anwenden('auto');
        }
    }
</script>

<button class="knopf" onclick={umschalten} title="Farbmodus wechseln">
    {#if modus === 'hell'}
        ☀️
    {:else if modus === 'dunkel'}
        🌙
    {:else}
        🌓
    {/if}
</button>

<style>
    .knopf {
        padding: 0.4rem 0.9rem;
        border: 1px solid var(--rand);
        border-radius: 999px; /* Pillenform */
        background: var(--kachel);
        color: inherit;
        font: inherit; 
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .knopf:hover {
        background: var(--kachel-hover);
    }
</style>