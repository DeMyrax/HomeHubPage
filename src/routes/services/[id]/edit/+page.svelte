<script>
    import ServiceForm from '#lib/components/ServiceForm.svelte';

    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();

    // After a failed save: what the user typed. Otherwise: the saved values.
    // $derived recalculates this automatically whenever form or data change.
    let values = $derived(
        form?.values ?? {
            name: data.service.name,
            url: data.service.url,
            icon: data.service.icon ?? '',
            categoryId: data.service.category_id,
            statusMode: data.service.status_mode,
            note: data.service.note,
            links: data.links
        }
    );

    /** @param {MouseEvent} event */
    function confirmDelete(event) {
        // confirm() shows a yes/no dialog. On "cancel", stop the form from being sent.
        if (!confirm(`Delete "${data.service.name}"?`)) {
            event.preventDefault();
        }
    }
</script>

<h2>Edit service</h2>

<ServiceForm
    action="?/update"
    categories={data.categories}
    icons={data.icons}
    {values}
    error={form?.error}
    submitLabel="Save changes"
/>

<!-- Separate small form, so deleting doesn't require the fields above to be valid -->
<form method="POST" action="?/delete" class="delete-form">
    <button type="submit" onclick={confirmDelete}>Delete service</button>
</form>

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

    /* Separated from the main form by a line, so it isn't clicked by accident */
    .delete-form {
        max-width: 28rem;
        margin-top: 2.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border);
    }

    /* Red outline button: clearly "dangerous", but less loud than the save button */
    .delete-form button {
        padding: 0.55rem 1.25rem;
        border: 1px solid light-dark(#dc2626, #f87171);
        border-radius: 8px;
        background: transparent;
        color: light-dark(#b91c1c, #fca5a5);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }

    .delete-form button:hover {
        background: light-dark(#fde8e8, #3b1d1d);
    }
</style>