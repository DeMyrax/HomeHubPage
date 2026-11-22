<script>
    import favicon from '#lib/assets/favicon.svg';
    import FarbmodusButton from '#lib/components/FarbmodusButton.svelte';
    // Globale CSS-Datei einbinden. "../" heißt: einen Ordner nach oben, von routes nach src
    import '../app.css';

    /** @type {{children: import('svelte').Snippet}} */
    let { children } = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <!-- Title in Browser-Tab -->
    <title>HomeHub</title>
</svelte:head>

<header class="kopfzeile">
    <h1>HomeHub</h1>
    <FarbmodusButton />
</header>

<main class="inhalt">
    <!-- Contain Site contnet -->
    {@render children()}
</main>

<style>
    /* Gleiche maximale Breite, mittig, mit Innenabstand */
    .kopfzeile,
    .inhalt {
        max-width: 1100px;
        margin: 0 auto;
        padding: 1.5rem;
    }

    /* Titel links, Knopf rechts, beide senkrecht mittig */
    .kopfzeile {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .kopfzeile h1 {
        margin: 0;
        font-size: 1.75rem;
    }
</style>