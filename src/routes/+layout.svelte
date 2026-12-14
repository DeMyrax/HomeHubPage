<script>
    import favicon from '#lib/assets/favicon.svg';
    import HeaderMenu from '#lib/components/HeaderMenu.svelte';
    import SearchBox from '#lib/components/SearchBox.svelte';
    import { page } from '$app/state';
    import { search } from '#lib/search.svelte.js';
    import '../app.css';

    // "data" comes from +layout.server.js: the title of the dashboard
    /** @type {import('./$types').LayoutProps} */
    let { data, children } = $props();

    // The search only makes sense where there are tiles: on the overview, and not in sort mode
    let showSearch = $derived(page.url.pathname === '/' && !page.url.searchParams.has('sort'));
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <title>{data.title}</title>
</svelte:head>

<!-- class "searching" while the search field is open, see the CSS below -->
<header class="site-header" class:searching={search.open}>
    <!-- The title doubles as a link back to the overview. "title" shows the full text on hover,
         in case a long title is cut off. -->
    <h1 title={data.title}><a href="/">{data.title}</a></h1>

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

    /* flex-shrink: 0 = the title is not squeezed, the search field shrinks instead.
       A title that is too long for the space is cut off with "…" (text-overflow),
       and leaves 6rem free for the two buttons on the right. */
    .site-header h1 {
        flex-shrink: 0;
        max-width: calc(100% - 6rem);
        margin: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 1.75rem;
    }

    /* While searching, a long title makes room for the search field: it may only take
       what is left after 16rem for search and buttons, but always at least 45% of the width.
       max() picks the larger of the two. Short titles like "HomeHub" are not affected. */
    .site-header.searching h1 {
        max-width: max(45%, calc(100% - 16rem));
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