<script>
    import ServiceForm from '#lib/components/ServiceForm.svelte';

    // data: categories from load()
    // form: whatever fail() sent back after an invalid submit (empty at first)
    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();
</script>

<h2>Add service</h2>

{#if data.categories.length === 0}
    <!-- A service needs a category, so point the user there first -->
    <p class="empty">You need a category first. <a href="/categories">Create one</a>, then come back here.</p>
{:else}
    <ServiceForm
        categories={data.categories}
        icons={data.icons}
        values={form?.values}
        error={form?.error}
        submitLabel="Save"
    />
{/if}

<style>
    h2 {
        margin: 0 0 1.5rem;
    }

    .empty {
        color: var(--text-muted);
    }
</style>