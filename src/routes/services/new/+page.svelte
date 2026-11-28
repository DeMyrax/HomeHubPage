<script>
    import ServiceForm from '#lib/components/ServiceForm.svelte';

    // data: categories from load()
    // form: whatever fail() sent back after an invalid submit (empty at first)
    /** @type {import('./$types').PageProps} */
    let { data, form } = $props();
</script>

<h2>Add service</h2>

<ServiceForm categories={data.categories} values={form?.values} error={form?.error} submitLabel="Save" />

<style>
    h2 {
        margin: 0 0 1.5rem;
    }
</style>