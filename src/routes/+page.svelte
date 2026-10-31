<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

<script>
    const dienste = [
        {name: 'Nasgul', url:'http://192.168.0.10:8080', kategorie: 'Zentral' },
        {name: 'Portainer01', url:'http://192.168.0.11:8080', kategorie: 'Zentral' },
        {name: 'Adguard Home', url:'http://192.168.0.12:8080', kategorie: 'Zentral' },
        {name: 'Speedtest', url:'http://192.168.0.13:8080', kategorie: 'Kleine Dienste' },
    ];

</script>

  <p>Ich habe {dienste.length} Dienste.</p>