<script>
    import favicon from '#lib/assets/favicon.svg';
    import ThemeToggle from '#lib/components/ThemeToggle.svelte';
    import '../app.css';

    /** @type {{children: import('svelte').Snippet}} */
    let { children } = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <!-- Title shown in the browser tab -->
    <title>HomeHub</title>
</svelte:head>

<header class="site-header">
    <h1>HomeHub</h1>
    <ThemeToggle />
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

    /* Title on the left, toggle on the right, both vertically centered */
    .site-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .site-header h1 {
        margin: 0;
        font-size: 1.75rem;
    }
</style>