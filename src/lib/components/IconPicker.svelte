<script>
    /**
     * @type {{
     *   icons: import('#lib/types.js').Icon[],
     *   selected?: string
     * }}
     */
    let { icons, selected = '' } = $props();

    // ---------- On this server ----------

    // Text in the filter field. bind:value keeps it in sync with what is typed.
    // The field has no "name", so it is not sent to the server.
    let filter = $state('');

    // Icons downloaded from the online collection while this form is open
    /** @type {import('#lib/types.js').Icon[]} */
    let downloaded = $state([]);

    // Address of the icon downloaded last; it is selected automatically
    let justDownloaded = $state('');

    // Newly downloaded icons first (so they are visible without scrolling), then all others
    let allIcons = $derived([
        ...downloaded,
        ...icons.filter((icon) => !downloaded.some((newIcon) => newIcon.url === icon.url))
    ]);

    // The icon that should be checked: the one just downloaded, otherwise the saved one
    let checkedUrl = $derived(justDownloaded || selected);

    /** @param {import('#lib/types.js').Icon} icon */
    function matchesFilter(icon) {
        return icon.name.includes(filter.trim().toLowerCase());
    }

    // ---------- Online ----------

    let onlineQuery = $state('');

    /** @type {{ name: string, file: string, preview: string }[]} */
    let onlineResults = $state([]);

    // 'idle' = nothing searched yet, 'loading', 'done', or 'offline' = collection not reachable
    let onlineStatus = $state('idle');

    let downloading = $state(''); // file name of the icon being downloaded right now
    let downloadError = $state('');

    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let searchTimer;

    // Called on every keystroke. Only searches once typing pauses for 300 ms,
    // instead of asking the server for every single letter ("debouncing").
    function scheduleSearch() {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(searchOnline, 300);
    }

    async function searchOnline() {
        const query = onlineQuery.trim();
        if (query.length < 2) {
            onlineResults = [];
            onlineStatus = 'idle';
            return;
        }

        onlineStatus = 'loading';
        try {
            // encodeURIComponent makes the text safe to put into an address (spaces, & etc.)
            const response = await fetch(`/api/icons/search?q=${encodeURIComponent(query)}`);
            const result = await response.json();

            // Typed on in the meantime? Then a newer search is coming, ignore this answer.
            if (query !== onlineQuery.trim()) {
                return;
            }
            onlineResults = result.icons;
            onlineStatus = result.online ? 'done' : 'offline';
        } catch {
            onlineStatus = 'offline';
        }
    }

    /** @param {{ name: string, file: string }} icon */
    async function download(icon) {
        downloading = icon.file;
        downloadError = '';
        try {
            const response = await fetch('/api/icons/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ file: icon.file })
            });
            const result = await response.json();
            if (!response.ok) {
                downloadError = result.error ?? `"${icon.name}" could not be downloaded.`;
                return;
            }

            // Put it at the front of "On this server", select it, and clear the filter so it is visible
            downloaded = [result.icon, ...downloaded.filter((newIcon) => newIcon.url !== result.icon.url)];
            justDownloaded = result.icon.url;
            filter = '';
        } catch {
            downloadError = 'The server could not be reached.';
        } finally {
            // Runs in every case, after success and after errors
            downloading = '';
        }
    }

    /** @param {KeyboardEvent} event */
    function searchOnEnter(event) {
        // Enter in a text field would normally submit the whole service form
        if (event.key === 'Enter') {
            event.preventDefault();
            clearTimeout(searchTimer);
            searchOnline();
        }
    }
</script>

<!-- fieldset + legend: groups the choices under one heading, also for screen readers -->
<fieldset class="icon-picker">
    <legend>Icon</legend>

    <!-- ---------- On this server ---------- -->
    <span class="section-title">On this server</span>

    <input class="search" type="search" placeholder="Filter icons…" aria-label="Filter icons" bind:value={filter} />

    <div class="choices">
        <!-- Each choice is a radio button. Only the checked one's value is sent as "icon". -->
        <label class="choice">
            <input type="radio" name="icon" value="" checked={checkedUrl === ''} />
            <span class="none">–</span>
            <span class="label">No icon</span>
        </label>

        {#each allIcons as icon (icon.url)}
            <!-- hidden instead of {#if}: hidden radios still belong to the form,
                 so the chosen icon is still sent even when the filter hides it -->
            <label class="choice" hidden={!matchesFilter(icon)} title={icon.name}>
                <input type="radio" name="icon" value={icon.url} checked={icon.url === checkedUrl} />
                <img src={icon.url} alt="" width="32" height="32" loading="lazy" />
                <span class="label">{icon.name}</span>
            </label>
        {/each}
    </div>

    <!-- ---------- Online ---------- -->
    <div class="online">
        <span class="section-title">Online <span class="hint">(dashboard-icons collection)</span></span>

        <input
            class="search"
            type="search"
            placeholder="Search online, e.g. frigate"
            aria-label="Search the online icon collection"
            bind:value={onlineQuery}
            oninput={scheduleSearch}
            onkeydown={searchOnEnter}
        />

        {#if onlineStatus === 'loading'}
            <p class="status">Searching…</p>
        {:else if onlineStatus === 'offline'}
            <p class="status">
                The online collection can't be reached. The icons above still work without internet.
            </p>
        {:else if onlineStatus === 'done' && onlineResults.length === 0}
            <p class="status">No icons found.</p>
        {/if}

        {#if downloadError}
            <p class="status error">{downloadError}</p>
        {/if}

        {#if onlineResults.length > 0}
            <div class="choices">
                {#each onlineResults as icon (icon.file)}
                    <!-- type="button": a plain button inside a form would submit the form -->
                    <button
                        type="button"
                        class="choice"
                        title="Download {icon.name}"
                        disabled={downloading !== ''}
                        onclick={() => download(icon)}
                    >
                        <!-- The preview comes straight from the online collection -->
                        <img src={icon.preview} alt="" width="32" height="32" loading="lazy" />
                        <span class="label">{downloading === icon.file ? 'Loading…' : icon.name}</span>
                    </button>
                {/each}
            </div>
        {/if}
    </div>
</fieldset>

<style>
    .icon-picker {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: none; /* fieldsets have a frame by default */
    }

    legend {
        margin-bottom: 0.35rem;
        padding: 0;
        font-weight: 600;
    }

    .section-title {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-muted);
    }

    .hint {
        font-weight: normal;
    }

    .search {
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit;
    }

    /* Grid of small tiles, scrolls when there are many icons */
    .choices {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
        gap: 0.4rem;
        max-height: 15rem;
        overflow-y: auto;
        padding: 0.4rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
    }

    .choice {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
        padding: 0.45rem 0.25rem;
        border: 2px solid transparent;
        border-radius: 8px;
        cursor: pointer;
    }

    /* Online results are buttons: remove the browser's default button look */
    button.choice {
        background: none;
        color: inherit;
        font: inherit;
    }

    button.choice:disabled {
        opacity: 0.6;
        cursor: wait;
    }

    /* Our display: flex above would otherwise override the hidden attribute */
    .choice[hidden] {
        display: none;
    }

    .choice:hover {
        background: var(--surface-hover);
    }

    /* The tile whose radio button is checked */
    .choice:has(input:checked) {
        border-color: var(--accent);
        background: var(--surface-hover);
    }

    /* Visible focus ring when using the keyboard */
    .choice:has(input:focus-visible),
    button.choice:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
    }

    /* Hide the round radio circle, but keep it usable with the keyboard */
    .choice input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }

    .choice img,
    .none {
        width: 32px;
        height: 32px;
        object-fit: contain;
    }

    .none {
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px dashed var(--border);
        border-radius: 50%;
        color: var(--text-muted);
    }

    /* Long names are cut off with "…" */
    .label {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.7rem;
        color: var(--text-muted);
    }

    .online {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-top: 0.75rem;
    }

    .status {
        margin: 0;
        font-size: 0.85rem;
        color: var(--text-muted);
    }

    .status.error {
        color: light-dark(#9b1c1c, #fca5a5);
    }
</style>