<script>
    import favicon from '#lib/assets/favicon.svg';
    import ThemeToggle from '#lib/components/ThemeToggle.svelte';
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

    <div class="header-actions">
        <a class="nav-link" href="/categories">Categories</a>
        <a class="add-link" href="/services/new">+ Add service</a>
        <ThemeToggle />
    </div>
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

    /* Link and toggle side by side */
    .header-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem;
    }

    /* Plain text link with a subtle background on hover */
    .nav-link {
        padding: 0.4rem 0.75rem;
        border-radius: 999px;
        color: inherit;
        text-decoration: none;
        font-weight: 600;
    }

    .nav-link:hover {
        background: var(--surface-hover);
    }

    .add-link {
        padding: 0.4rem 0.9rem;
        border-radius: 999px;
        background: var(--accent);
        color: white;
        text-decoration: none;
        font-weight: 600;
    }
</style>