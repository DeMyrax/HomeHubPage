<p align="center">
  <img src="static/app-icons/icon-192.png" width="96" height="96" alt="HomeHub icon">
</p>

<h1 align="center">HomeHub</h1>

<p align="center">
  A self-hosted dashboard for the services in your home network,<br>
  managed right in the browser. No configuration files needed.
</p>

![HomeHub overview in light mode](docs/screenshots/overview-light.png)

## Features

- **Manage everything in the browser:** add, edit, sort and delete services and categories without touching a configuration file.
- **Online status:** every minute, HomeHub checks whether each service answers and shows a green or red dot together with the response time.
- **Maintenance mode and link-only tiles:** mark a service as under maintenance, or add bookmarks that are not checked at all.
- **Icons:** a starter set is included. More icons can be searched in the [dashboard-icons](https://github.com/homarr-labs/dashboard-icons) collection or uploaded (SVG, PNG, WebP).
- **Info window** on every tile with notes and additional links, for example to an admin page or documentation.
- **Quick search:** just start typing to filter the tiles, press Enter to open the first match.
- **Light and dark mode**, a layout for phones, and installable as an app (PWA).
- **Backup and restore** of all services, categories, settings and icons as a single ZIP file.
- **Lightweight:** one container, all data in a single SQLite file.

## Screenshots

| Dark mode | Info window |
| --- | --- |
| ![Overview in dark mode](docs/screenshots/overview-dark.png) | ![Info window with status, note and links](docs/screenshots/info-window.png) |

| Editing a service | On a phone |
| --- | --- |
| <img src="docs/screenshots/edit-service.png" height="420" alt="Form for editing a service with the icon picker"> | <img src="docs/screenshots/mobile.png" height="420" alt="Overview on a phone"> |

## Getting started

HomeHub runs as a Docker container. Images for `linux/amd64` are published to the GitHub Container Registry.

1. Create a `compose.yaml`:

   ```yaml
   services:
     homehub:
       image: ghcr.io/demyrax/homehubpage:latest
       container_name: homehub
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         # The address you open HomeHub with (protocol, host and port)
         ORIGIN: "http://192.168.1.10:3000"
       volumes:
         - homehub-data:/app/data

   volumes:
     homehub-data:
   ```

2. Change `ORIGIN` to the address of your server (see [Configuration](#configuration)).
3. Start it:

   ```sh
   docker compose up -d
   ```

4. Open the address in your browser. On the first start, the dashboard is empty and guides you through creating your first category and service.

The same file also works as a stack in tools like Portainer.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `ORIGIN` | *(required)* | The full address HomeHub is opened with, e.g. `http://192.168.1.10:3000` or `https://homehub.example.com`. Forms (saving, deleting, …) only work when HomeHub is opened from exactly this address. |
| `PORT` | `3000` | Port HomeHub listens on inside the container. |
| `BODY_SIZE_LIMIT` | `50M` | Largest allowed upload, e.g. when restoring a backup. |

All data (the database and the icons) is stored in `/app/data`. Mount a volume there, so it is kept when the container is updated.

### Behind a reverse proxy

Forward your reverse proxy to port 3000 of the container and set `ORIGIN` to the HTTPS address, e.g. `https://homehub.example.com`. Installing HomeHub as an app on a phone requires HTTPS.

### Security

HomeHub has no user accounts: everyone who can open it can also change the dashboard. Only make it reachable from your home network, not from the internet.

### How the status check works

HomeHub opens a TCP connection to the host and port of each service's address and closes it again. This works without logging in and also with self-signed certificates, but it only tells whether something answers on that port, not whether the service works correctly.

Inside a container, `localhost` and `127.0.0.1` mean the container itself. For services on the same machine, use the machine's IP address or host name instead.

## Updating

```sh
docker compose pull
docker compose up -d
```

The data in the volume is kept. Changes to the database are applied automatically on start. Creating a backup first (menu → *Backup and restore*) never hurts.

## Development

Requirements: [Node.js](https://nodejs.org/) 24 and npm.

```sh
npm install
npm run dev      # development server on http://localhost:5173
npm run check    # type check (JSDoc)
npm run build    # production build in ./build
```

During development, the data is stored in `./data`, which Git ignores.

### Releases

Pushing a version tag starts a GitHub Actions workflow that builds the image and publishes it to the GitHub Container Registry of the repository owner:

```sh
npm version minor      # or patch / major
git push --follow-tags
```

## Built with

- [SvelteKit](https://svelte.dev/) with Svelte 5 and `adapter-node`
- JavaScript with JSDoc type checking, no TypeScript
- SQLite through Node's built-in `node:sqlite`, plain SQL without an ORM
- [fflate](https://github.com/101arrowz/fflate) for backup files

## Credits

- Service icons from [dashboard-icons](https://github.com/homarr-labs/dashboard-icons), licensed under the Apache License 2.0 (see [`starter-icons/README.md`](starter-icons/README.md)). All product names, logos and brands are property of their respective owners.
- Interface icons from [Tabler Icons](https://tabler.io/icons) (MIT license).

## License

[MIT](LICENSE)
