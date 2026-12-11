<script>
    import favicon from '#lib/assets/favicon.svg';
    import HeaderMenu from '#lib/components/HeaderMenu.svelte';
    import '../app.css';

    /** @type {{children: import('svelte').Snippet}} */
    let { children } = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <title>HomeHub</title>
</svelte:head>

<header class="site-header">
    <!-- The title doubles as a link back to the overview -->
    <h1><a href="/">HomeHub</a></h1>

    <!-- Everything else (add, categories, sort, theme) is inside the ⋯ menu -->
    <HeaderMenu />
</header>

<main class="content">
    {@render children()}
</main>

<style>
    /* Same max width, centered, with inner spacing */
    .site-header,
    .content {
        max-width: 1100px;
        margin: 0 auto;
        padding: 1.5rem;
    }

    /* Title on the left, actions on the right, both vertically centered */
    .site-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    }

    .site-header h1 {
        margin: 0;
        font-size: 1.75rem;
    }

    /* The title link looks like plain text */
    .site-header h1 a {
        color: inherit;
        text-decoration: none;
    }
</style>