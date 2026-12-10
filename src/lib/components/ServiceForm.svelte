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
     *     statusMode: import('#lib/types.js').StatusMode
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
        { value: 'maintenance', label: 'Maintenance (Shown as unavailable)' },
        { value: 'off', label: 'Off (No status check)' }
    ];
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
    select {
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit; /* form fields use their own font by default */
        font-weight: normal;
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

    button {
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