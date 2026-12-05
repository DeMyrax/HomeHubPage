<script>
    import { enhance } from '$app/forms';
    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();

    /**
     * Asks before deleting, and warns if services will be deleted too.
     * @param {MouseEvent} event
     * @param {import('#lib/types.js').CategoryWithCount} category
     */
    function confirmDelete(event, category) {
        let message = `Delete the category "${category.name}"?`;
        if (category.service_count > 0) {
            // \n is a line break
            message += `\n\nIts ${category.service_count} service(s) will be deleted as well. This cannot be undone.`;
        }
        if (!confirm(message)) {
            event.preventDefault(); // "cancel" clicked: don't send the form
        }
    }
</script>

<h2>Categories</h2>

<!-- Add a new category -->
<form method="POST" action="?/add" class="add-form">
    <input
        name="name"
        required
        maxlength="40"
        placeholder="New category"
        aria-label="New category name"
        value={form?.formId === 'add' ? form.name : ''}
    />
    <button type="submit" class="primary">Add</button>
</form>

{#if form?.formId === 'add'}
    <p class="error add-error">{form.error}</p>
{/if}

{#if data.categories.length === 0}
    <p class="empty">No categories yet. Add your first one above.</p>
{/if}

<ul class="category-list">
    {#each data.categories as category, index (category.id)}
        <li>
            <!-- One form, two buttons: only the clicked button sends its "direction" -->
            <form method="POST" action="?/move" use:enhance class="move-form">
                <input type="hidden" name="id" value={category.id} />
                <button
                    name="direction"
                    value="-1"
                    disabled={index === 0}
                    aria-label="Move {category.name} up"
                >
                    ▲
                </button>
                <button
                    name="direction"
                    value="1"
                    disabled={index === data.categories.length - 1}
                    aria-label="Move {category.name} down"
                >
                    ▼
                </button>
            </form>

            <!-- Rename. The hidden field tells the server which category is meant. -->
            <form method="POST" action="?/rename" class="rename-form">
                <input type="hidden" name="id" value={category.id} />
                <input
                    name="name"
                    required
                    maxlength="40"
                    aria-label="Name of {category.name}"
                    value={form?.formId === category.id ? form.name : category.name}
                />
                <button type="submit" class="secondary">Rename</button>
            </form>

            <span class="count">
                {category.service_count}
                {category.service_count === 1 ? 'service' : 'services'}
            </span>

            <form method="POST" action="?/delete" class="delete-form">
                <input type="hidden" name="id" value={category.id} />
                <button type="submit" class="danger" onclick={(event) => confirmDelete(event, category)}>
                    Delete
                </button>
            </form>

            <!-- Only shown on the row whose form caused the error -->
            {#if form?.formId === category.id}
                <p class="error">{form.error}</p>
            {/if}
        </li>
    {/each}
</ul>

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

    .add-form {
        display: flex;
        gap: 0.5rem;
        max-width: 32rem;
    }

    .add-form input {
        flex: 1;
    }

    input {
        min-width: 0;
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit;
    }

    button {
        padding: 0.55rem 1rem;
        border-radius: 8px;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }

    .primary {
        border: none;
        background: var(--accent);
        color: white;
    }

    .secondary {
        border: 1px solid var(--border);
        background: var(--surface);
        color: inherit;
    }

    .secondary:hover {
        background: var(--surface-hover);
    }

    /* Red outline, like the delete button on the edit page */
    .danger {
        border: 1px solid light-dark(#dc2626, #f87171);
        background: transparent;
        color: light-dark(#b91c1c, #fca5a5);
    }

    .danger:hover {
        background: light-dark(#fde8e8, #3b1d1d);
    }

    .error {
        flex-basis: 100%; /* inside a row: takes a full line of its own */
        margin: 0;
        padding: 0.6rem 0.9rem;
        border-radius: 8px;
        background: light-dark(#fde8e8, #3b1d1d);
        color: light-dark(#9b1c1c, #fca5a5);
    }

    .add-error {
        max-width: 32rem;
        margin-top: 0.75rem;
    }

    .empty {
        color: var(--text-muted);
    }

    /* One card per category */
    .category-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-width: 40rem;
        margin: 2rem 0 0;
        padding: 0;
        list-style: none; /* no bullet points */
    }

    .category-list li {
        display: flex;
        flex-wrap: wrap; /* on small screens, parts move to the next line */
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
    }

    .category-list input {
        background: var(--bg);
    }

    /* Wants 18rem, may grow or shrink. On phones it fills the first line. */
    .rename-form {
        display: flex;
        flex: 1 1 14rem;
        gap: 0.5rem;
        min-width: 0; 
    }

    .rename-form input {
        flex: 1;
    }

    .count {
        color: var(--text-muted);
        font-size: 0.9rem;
        white-space: nowrap;
    }

    /* Pushes the delete button to the right end of its line */
    .delete-form {
        margin-left: auto;
    }

    /* Two small stacked arrow buttons */
    .move-form {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    }

    .move-form button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.4rem;
        padding: 0;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--bg);
        color: inherit;
        font-size: 0.65rem;
    }

    .move-form button:hover:not(:disabled) {
        border-color: var(--accent);
        background: var(--accent);
        color: white;
    }

    /* First category can't go up, last can't go down */
    .move-form button:disabled {
        opacity: 0.3;
        cursor: default;
    }
</style>