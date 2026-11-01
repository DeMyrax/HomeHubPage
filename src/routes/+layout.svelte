<script>
    import favicon from '#lib/assets/favicon.svg';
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
</header>

<main class="inhalt">
    <!-- Contain Site contnet -->
    {@render children()}
</main>

<style>
    /* Kategorie-Überschrift: klein, gedimmt, Großbuchstaben mit etwas Buchstabenabstand */
    h2 {
        margin: 2rem 0 0.75rem;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-gedimmt);
    }

    .raster {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }
</style>