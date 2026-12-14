<script>
    // data: the current title (from the layout) plus default and maximum length (from this page).
    // form: what the save action returned.
    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();
</script>

<h2>Settings</h2>

{#if form?.error}
    <p class="message error">{form.error}</p>
{/if}
{#if form?.saved}
    <p class="message success">Saved.</p>
{/if}

<form method="POST" action="?/save">
    <label>
        <span>Dashboard title <span class="hint">(shown in the header and in the browser tab)</span></span>
        <!-- After an error, show what was typed, otherwise the saved title -->
        <input
            name="title"
            value={form?.title ?? data.title}
            maxlength={data.titleMaxLength}
            placeholder={data.defaultTitle}
            autocomplete="off"
        />
        <span class="hint">
            Max. {data.titleMaxLength} characters. Leave empty to go back to "{data.defaultTitle}".
        </span>
    </label>

    <button type="submit">Save</button>
</form>

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

    form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        max-width: 28rem;
    }

    label {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        font-weight: 600;
    }

    input {
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit;
        font-weight: normal;
    }

    .hint {
        color: var(--text-muted);
        font-size: 0.85rem;
        font-weight: normal;
    }

    button {
        align-self: flex-start;
        padding: 0.55rem 1.25rem;
        border: none;
        border-radius: 8px;
        background: var(--accent);
        color: white;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }

    .message {
        max-width: 28rem;
        margin: 0 0 1rem;
        padding: 0.75rem 1rem;
        border-radius: 8px;
    }

    .error {
        border: 1px solid light-dark(#dc2626, #f87171);
        background: light-dark(#fde8e8, #3b1d1d);
    }

    .success {
        border: 1px solid light-dark(#16a34a, #4ade80);
        background: light-dark(#eafaf0, #13281b);
    }
</style>