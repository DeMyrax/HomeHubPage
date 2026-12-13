<script>
    // Only the content of the info window. Opening, closing and positioning happen in ServiceTile.
    /**
     * @type {{
     *   service: import('#lib/types.js').Service,
     *   status?: import('#lib/types.js').ServiceStatus,
     *   statusLabel: string,
     *   links: import('#lib/types.js').ServiceLink[]
     * }}
     */
    let { service, status, statusLabel, links } = $props();
</script>

<h3>{service.name}</h3>
<!-- The main address, e.g. to see the IP and port without opening the service -->
<p class="address">{service.url}</p>

<!-- No status line for "off", there is nothing to report -->
{#if service.status_mode !== 'off'}
    <p class="status">
        <span
            class="dot"
            class:online={service.status_mode === 'on' && status?.online === true}
            class:offline={service.status_mode === 'on' && status?.online === false}
        ></span>
        {statusLabel}
    </p>
{/if}

{#if service.note}
    <!-- white-space: pre-line (see below) keeps the line breaks of the note -->
    <p class="note">{service.note}</p>
{/if}

{#if links.length > 0}
    <ul class="links">
        {#each links as link (link.id)}
            <li>
                <!-- Without a label, the URL itself is the link text -->
                <a href={link.url} target="_blank">{link.label || link.url}</a>
                {#if link.label}
                    <span class="link-url">{link.url}</span>
                {/if}
            </li>
        {/each}
    </ul>
{/if}

<!-- On touch devices this is the only way to edit, because the ✎ corner button is hidden there -->
<a class="edit-link" href="/services/{service.id}/edit">✎ Edit service</a>

<style>
    h3 {
        margin: 0;
        font-size: 1rem;
    }

    p {
        margin: 0.5rem 0 0;
    }

    /* Long addresses wrap anywhere instead of sticking out of the window */
    .address,
    .link-url {
        overflow-wrap: anywhere;
        color: var(--text-muted);
        font-size: 0.8rem;
    }

    .address {
        margin-top: 0.15rem;
    }

    .status {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.9rem;
    }

    /* Same colours as the dot on the tile. Grey for "not checked yet" and maintenance. */
    .dot {
        flex-shrink: 0;
        width: 0.55rem;
        height: 0.55rem;
        border-radius: 50%;
        background: var(--text-muted);
    }

    .dot.online {
        background: #22c55e;
    }

    .dot.offline {
        background: #ef4444;
    }

    .note {
        padding-top: 0.5rem;
        border-top: 1px solid var(--border);
        font-size: 0.9rem;
        white-space: pre-line; /* line breaks from the note are shown as line breaks */
        overflow-wrap: anywhere;
    }

    /* Links as a plain list, each with its address below */
    .links {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        margin: 0.5rem 0 0;
        padding: 0.5rem 0 0;
        border-top: 1px solid var(--border);
        list-style: none;
    }

    .links li {
        display: flex;
        flex-direction: column;
    }

    .links a {
        color: var(--accent);
        overflow-wrap: anywhere;
        font-size: 0.9rem;
    }

    .edit-link {
        display: inline-block;
        margin-top: 0.75rem;
        color: var(--text-muted);
        font-size: 0.85rem;
        text-decoration: none;
    }

    .edit-link:hover {
        color: var(--text);
    }
</style>