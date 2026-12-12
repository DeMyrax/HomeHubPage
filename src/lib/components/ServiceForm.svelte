<script>
    import IconPicker from '#lib/components/IconPicker.svelte';

    /**
     * @type {{
     *   categories: import('#lib/types.js').Category[],
     *   icons: import('#lib/types.js').Icon[],
     *   values?: {
     *     name: string,
     *     url: string,
     *     icon: string,
     *     categoryId: number,
     *     statusMode: import('#lib/types.js').StatusMode,
     *     note: string,
     *     links: { label: string, url: string }[]
     *   },
     *   error?: string,
     *   submitLabel: string,
     *   action?: string
     * }}
     */
    let { categories, icons, values, error, submitLabel, action } = $props();
    // Choices for the "Status check" drop-down. "value" is what gets saved in the database.
    const statusOptions = [
        { value: 'on', label: 'On' },
        { value: 'maintenance', label: 'Maintenance (shown as unavailable)' },
        { value: 'off', label: 'Off (no status check)' }
    ];

    // Each link row gets a number that never repeats. Svelte uses it to tell the rows apart,
    // so removing a row in the middle removes exactly that row. It is not saved anywhere.
    let nextKey = 0;

    /**
     * @param {{ label: string, url: string }} [link] - an existing link, or nothing for an empty row
     * @returns {{ key: number, label: string, url: string }}
     */
    function newRow(link = { label: '', url: '' }) {
        nextKey += 1;
        return { key: nextKey, label: link.label, url: link.url };
    }

    // The link rows shown in the form, starting with the saved links.
    // A $derived declared with "let" can also be changed by assigning a new list to it.
    let rows = $derived((values?.links ?? []).map((link) => newRow(link)));

    function addRow() {
        rows = [...rows, newRow()]; // a new list: the old rows plus one empty row
    }

    /** @param {number} key */
    function removeRow(key) {
        rows = rows.filter((row) => row.key !== key); // a new list without this row
    }
</script>

<!-- Shared by "add" and "edit". Everything that differs comes in as a prop. -->
<form method="POST" {action} enctype="multipart/form-data" class="service-form">
    {#if error}
        <p class="error">{error}</p>
    {/if}

    <!-- "name" is the key the server reads with formData.get('name') -->
    <label>
        Name
        <input name="name" required value={values?.name ?? ''} />
    </label>

    <label>
        URL
        <!-- type="text": type="url" would make the browser reject addresses without http:// -->
        <!-- inputmode="url": phones still show a keyboard suited for addresses -->
        <input
            name="url"
            type="text"
            inputmode="url"
            required
            placeholder="192.168.0.10:8080 or https://…"
            value={values?.url ?? ''}
        />
    </label>

    <label>
        Category
        <select name="category_id" required>
            {#each categories as category (category.id)}
                <option value={category.id} selected={category.id === values?.categoryId}>
                    {category.name}
                </option>
            {/each}
        </select>
    </label>

    <label>
        Status check
        <select name="status_mode">
            {#each statusOptions as option (option.value)}
                <!-- A new service has no values yet, so "on" is preselected -->
                <option value={option.value} selected={option.value === (values?.statusMode ?? 'on')}>
                    {option.label}
                </option>
            {/each}
        </select>
    </label>

    <IconPicker {icons} selected={values?.icon ?? ''} />

    <label>
        <span>Or upload your own <span class="hint">(SVG, PNG or WebP, max. 512 KB)</span></span>
        <!-- accept: the file dialog only offers these types (the server checks again) -->
        <input type="file" name="icon_file" accept=".svg,.png,.webp" />
    </label>

    <label>
        <span>Note <span class="hint">(optional, shown in the info panel, max. 500 characters)</span></span>
        <!-- maxlength: the browser stops at 500 characters (the server checks again) -->
        <textarea name="note" rows="3" maxlength="500" value={values?.note ?? ''}></textarea>
    </label>

    <!-- fieldset + legend: groups the link rows under one heading, also for screen readers -->
    <fieldset class="links">
        <legend>Additional links <span class="hint">(optional, shown in the info panel)</span></legend>

        {#each rows as row (row.key)}
            <div class="link-row">
                <!-- Same names in every row: the server reads them all with getAll() -->
                <input name="link_label" placeholder="Label, e.g. Admin" aria-label="Link label" value={row.label} />
                <input
                    name="link_url"
                    type="text"
                    inputmode="url"
                    placeholder="URL"
                    aria-label="Link URL"
                    value={row.url}
                />
                <!-- type="button": only runs removeRow, does not submit the form -->
                <button type="button" class="remove-link" aria-label="Remove link" onclick={() => removeRow(row.key)}>
                    ✕
                </button>
            </div>
        {/each}

        <button type="button" class="add-link" onclick={addRow}>+ Add link</button>
    </fieldset>

    <div class="form-actions">
        <a href="/">Cancel</a>
        <button type="submit">{submitLabel}</button>
    </div>
</form>

<style>
    /* Fields stacked vertically, not too wide on large screens */
    .service-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        max-width: 28rem;
    }

    /* Label text above its field */
    label {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        font-weight: 600;
    }

    input,
    select,
    textarea {
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit; /* form fields use their own font by default */
        font-weight: normal;
        
    }

    /* Let the note field only grow downwards, not sideways */
    textarea {
        resize: vertical;
    }

    /* No browser frame around the group, the legend looks like the other labels */
    .links {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin: 0;
        padding: 0;
        border: none;
    }

    .links legend {
        margin-bottom: 0.35rem;
        padding: 0;
        font-weight: 600;
    }

    /* Label narrower than the URL, remove button at the end */
    .link-row {
        display: grid;
        grid-template-columns: 2fr 3fr auto;
        gap: 0.5rem;
    }

    /* min-width: 0 lets the fields shrink inside the grid on small screens */
    .link-row input {
        min-width: 0;
    }

    .remove-link {
        padding: 0 0.6rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: transparent;
        color: var(--text-muted);
        font: inherit;
        cursor: pointer;
    }

    .remove-link:hover {
        color: var(--text);
    }

    /* Looks like a link, so it doesn't compete with the save button */
    .add-link {
        align-self: flex-start;
        padding: 0.25rem 0;
        border: none;
        background: transparent;
        color: var(--accent);
        font: inherit;
        cursor: pointer;
    }

    .hint {
        font-weight: normal;
        font-size: 0.85rem;
        color: var(--text-muted);
    }

    /* Red box for error messages, readable in light and dark mode */
    .error {
        margin: 0;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        background: light-dark(#fde8e8, #3b1d1d);
        color: light-dark(#9b1c1c, #fca5a5);
    }

    /* Cancel and submit side by side, aligned to the right */
    .form-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 1rem;
    }

    .form-actions a {
        color: var(--text-muted);
    }

    /* The save button. Only type="submit", so the link buttons above keep their own look. */
    button[type='submit'] {
        padding: 0.55rem 1.25rem;
        border: none;
        border-radius: 8px;
        background: var(--accent);
        color: white;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }
</style>