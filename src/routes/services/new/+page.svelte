<script>
    // data: categories from load()
    // form: whatever fail() sent back after an invalid submit (empty at first)
    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();
</script>

<h2>Add service</h2>

<form method="POST" class="service-form">
    {#if form?.error}
        <p class="error">{form.error}</p>
    {/if}

    <!-- "name" is the key the server reads with formData.get('name') -->
    <label>
        Name
        <input name="name" required value={form?.values.name ?? ''} />
    </label>

    <label>
        URL
        <input
            name="url"
            type="url"
            required
            placeholder="http://192.168.0.10:8080"
            value={form?.values.url ?? ''}
        />
    </label>

    <label>
        Category
        <select name="category_id" required>
            {#each data.categories as category (category.id)}
                <option value={category.id} selected={category.id === form?.values.categoryId}>
                    {category.name}
                </option>
            {/each}
        </select>
    </label>

    <label>
        <span>Icon <span class="hint">(optional, e.g. /icons/portainer.svg)</span></span>
        <input name="icon" value={form?.values.icon ?? ''} />
    </label>

    <div class="form-actions">
        <a href="/">Cancel</a>
        <button type="submit">Save</button>
    </div>
</form>

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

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

    /* Cancel and Save side by side, aligned to the right */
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