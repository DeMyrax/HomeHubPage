<script>
    // "form" is what the restore action returned: an error or the counts after a restore
    /** @type {import('./$types').PageProps} */
    let { form } = $props();

    /** @param {SubmitEvent} event */
    function confirmRestore(event) {
        // onsubmit runs only after the browser checked the form (file chosen), then asks once more.
        // On "cancel", preventDefault() stops the form from being sent.
        if (
            !confirm(
                'Replace ALL categories, services, links and icons with this backup? This cannot be undone.'
            )
        ) {
            event.preventDefault();
        }
    }
</script>

<h2>Backup and restore</h2>

<section>
    <h3>Backup</h3>
    <p>Downloads one ZIP file with all categories, services, links and icons.</p>
    <!-- "download": the browser saves the file instead of opening it as a page -->
    <a class="button primary" href="/backup/download" download>Download backup</a>
</section>

<section>
    <h3>Restore</h3>
    <p class="warning">
        Restoring <strong>replaces everything</strong>: all current categories, services, links and icons
        are deleted and replaced by the content of the backup. This cannot be undone.
    </p>

    {#if form?.error}
        <p class="message error">{form.error}</p>
    {/if}
    {#if form?.restored}
        <p class="message success">
            Backup restored: {form.restored.categories} categories, {form.restored.services} services,
            {form.restored.icons} icons. <a href="/">Go to the overview</a>
        </p>
    {/if}

    <!-- enctype="multipart/form-data" is needed for sending files -->
    <form method="POST" action="?/restore" enctype="multipart/form-data" onsubmit={confirmRestore}>
        <input type="file" name="backup" accept=".zip,application/zip" required />
        <button type="submit" class="button danger">Restore backup</button>
    </form>
</section>

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

    h3 {
        margin: 0 0 0.5rem;
        font-size: 1.1rem;
    }

    section {
        max-width: 36rem;
        margin-bottom: 2.5rem;
    }

    p {
        margin: 0 0 1rem;
        color: var(--text-muted);
    }

    form {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem;
    }

    input[type='file'] {
        flex: 1;
        min-width: 0;
        padding: 0.45rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        color: inherit;
        font: inherit;
    }

    /* Links and buttons look the same */
    .button {
        display: inline-block;
        padding: 0.55rem 1rem;
        border-radius: 8px;
        font: inherit;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
    }

    .primary {
        border: none;
        background: var(--accent);
        color: white;
    }

    /* Red outline, like the delete buttons */
    .danger {
        border: 1px solid light-dark(#dc2626, #f87171);
        background: transparent;
        color: light-dark(#b91c1c, #fca5a5);
    }

    .danger:hover {
        background: light-dark(#fde8e8, #3b1d1d);
    }

    /* Yellowish box, so the warning is noticed before choosing a file */
    .warning {
        padding: 0.75rem 1rem;
        border: 1px solid light-dark(#f59e0b, #b45309);
        border-radius: 8px;
        background: light-dark(#fffbeb, #2b2112);
        color: inherit;
    }

    .message {
        padding: 0.75rem 1rem;
        border-radius: 8px;
        color: inherit;
    }

    .error {
        border: 1px solid light-dark(#dc2626, #f87171);
        background: light-dark(#fde8e8, #3b1d1d);
    }

    .success {
        border: 1px solid light-dark(#16a34a, #4ade80);
        background: light-dark(#eafaf0, #13281b);
    }

    .message a {
        color: var(--accent);
    }
</style>