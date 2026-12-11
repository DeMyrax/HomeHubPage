<script>
    import favicon from '#lib/assets/favicon.svg';
    import HeaderMenu from '#lib/components/HeaderMenu.svelte';
    import SearchBox from '#lib/components/SearchBox.svelte';
    import { page } from '$app/state';
    import '../app.css';

    /** @type {{children: import('svelte').Snippet}} */
    let { children } = $props();

    // The search only makes sense where there are tiles: on the overview, and not in sort mode
    let showSearch = $derived(page.url.pathname === '/' && !page.url.searchParams.has('sort'));
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <title>HomeHub</title>
</svelte:head>

<header class="site-header">
    <!-- The title doubles as a link back to the overview -->
    <h1><a href="/">HomeHub</a></h1>

    <div class="header-actions">
        {#if showSearch}
            <SearchBox />
        {/if}

        <!-- Everything else (add, categories, sort, theme) is inside the ⋯ menu -->
        <HeaderMenu />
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

    /* Title on the left, actions on the right, both vertically centered, always in one row */
    .site-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    }

    /* flex-shrink: 0 = the title never gets squeezed, the search field shrinks instead */
    .site-header h1 {
        flex-shrink: 0;
        margin: 0;
        font-size: 1.75rem;
    }

    /* The title link looks like plain text */
    .site-header h1 a {
        color: inherit;
        text-decoration: none;
    }

    /* Small phones: a bit less space at the edges and a smaller title,
       so the search field still has room next to it */
    @media (max-width: 480px) {
        .site-header,
        .content {
            padding: 1rem;
        }

        .site-header h1 {
            font-size: 1.4rem;
        }
    }

    /* Search and menu side by side. min-width: 0 allows this box to get narrower
       than its content wants, which lets the search field shrink on small screens. */
    .header-actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        min-width: 0;
    }
</style>