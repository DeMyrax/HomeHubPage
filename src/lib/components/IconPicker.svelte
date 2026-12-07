<script>
    /**
     * @type {{
     *   icons: import('#lib/types.js').Icon[],
     *   selected?: string
     * }}
     */
    let { icons, selected = '' } = $props();

    // Text in the filter field. bind:value keeps it in sync with what is typed.
    // The field has no "name", so it is not sent to the server.
    let filter = $state('');

    /** @param {import('#lib/types.js').Icon} icon */
    function matchesFilter(icon) {
        return icon.name.includes(filter.trim().toLowerCase());
    }
</script>

<!-- fieldset + legend: groups the choices under one heading, also for screen readers -->
<fieldset class="icon-picker">
    <legend>Icon</legend>

    <input class="filter" type="search" placeholder="Filter icons…" aria-label="Filter icons" bind:value={filter} />

    <div class="choices">
        <!-- Each choice is a radio button. Only the checked one's value is sent as "icon". -->
        <label class="choice">
            <input type="radio" name="icon" value="" checked={selected === ''} />
            <span class="none">–</span>
            <span class="label">No icon</span>
        </label>

        {#each icons as icon (icon.url)}
            <!-- hidden instead of {#if}: hidden radios still belong to the form,
                 so the chosen icon is still sent even when the filter hides it -->
            <label class="choice" hidden={!matchesFilter(icon)} title={icon.name}>
                <input type="radio" name="icon" value={icon.url} checked={icon.url === selected} />
                <img src={icon.url} alt="" width="32" height="32" loading="lazy" />
                <span class="label">{icon.name}</span>
            </label>
        {/each}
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

    .filter {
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

    /* Visible focus ring when using the keyboard (arrow keys switch between choices) */
    .choice:has(input:focus-visible) {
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
</style>