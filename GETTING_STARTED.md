# Getting started

## Quick start

Install Docker with Compose v2.20+, the Node.js version in
[`.node-version`](.node-version), and the pnpm version in
[`package.json`](package.json). For the interactive terminal workspace, also
install tmux (`brew install tmux` on macOS or use your Linux package manager).

With tmux installed, run:

```bash
./start.sh
```

To start only the Docker services, run:

```bash
node infrastructure/setup.mjs init
pnpm install --frozen-lockfile
pnpm project:doctor
pnpm dev:services:up
```

Setup creates `.env`, a clone-specific identity, and unique secrets on the first
run. It selects available development ports and prints the application URL.
Existing `.env` files are preserved. If a port is taken later, change the
matching `DEV_*_PORT` value in `.env`. Create a separate `.env` for each clone.

## Environment and access

The fallback identity hashes the checkout path so equal folder names are distinct.
`COMPOSE_PROJECT_NAME` overrides identity when adopting an existing installation.

`APP_NAME` is the common display name. `APP_URL` optionally specifies a public
origin. `DEV_APP_DOMAIN`/`PROD_APP_DOMAIN` override `APP_DOMAIN`; a configured
domain yields HTTPS URLs. The Compose wrapper derives auth, API host configuration,
encoded database credentials, profiles, and public branding. Public app name/URL
and the Better Auth URL come from `APP_NAME` and `APP_URL`; old
`NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, and `BETTER_AUTH_URL` entries
in an existing `.env` are ignored by the wrapper.

Initialization generates the host-side `DATABASE_URL` from `POSTGRES_USER`,
`POSTGRES_PASSWORD`, `POSTGRES_DB`, and the selected development database port.
If you change those settings later, update `DATABASE_URL` as well for host-side
database tools. An existing PostgreSQL volume does not automatically create a new
user or database when these values change; migrate its data and roles deliberately.

Host port bindings are configured in `.env`. `DEV_BIND_ADDRESS` controls the
development web proxy, `DEV_INTERNAL_BIND_ADDRESS` controls the direct frontend,
backend, database, cache, and optional development service ports, and
`PROD_BIND_ADDRESS` controls the production web proxy. They default to `127.0.0.1`.
To open development from another device, set `DEV_BIND_ADDRESS=0.0.0.0` and set
`APP_URL` to an address that device can reach, such as
`http://192.168.1.10:8080`; then recreate the proxy with `pnpm dev:services:up`.
`0.0.0.0` is a bind address, not a browser URL. Leave
`DEV_INTERNAL_BIND_ADDRESS` on loopback unless you deliberately need direct
network access to those development services. If you do, use `0.0.0.0` so
host-side tools can still connect through localhost; exposing direct backend or
data ports bypasses the proxy and requires your own network controls. For
production, keep the proxy on loopback when using the Cloudflare tunnel, or set
`PROD_BIND_ADDRESS` to the intended host interface behind a trusted TLS ingress
and configure the public `APP_DOMAIN` or `APP_URL` separately.

For extra exact web origins, set comma-separated `TRUSTED_ORIGINS` (include the port). Avoid wildcards.
Existing deployments with Microsoft sign-in must migrate their Microsoft account
IDs from `sub` to verified `oid` values before enabling Microsoft sign-in on
Better Auth 1.7. Follow the [Better Auth migration guide](https://better-auth.com/docs/guides/1-7-upgrade-guide#migrate-microsoft-account-identifiers)
for the data migration and keep Microsoft sign-in disabled until it is complete.

Use `NEXT_PUBLIC_API_URL` for a separate API origin and optionally
`NEXT_PUBLIC_AUTH_URL` for a separate auth endpoint. Public settings are bundled
at frontend build time. Rebuild after changing them in production.

## Local services

`LOCAL_SERVICES_ENABLED=true` starts Mailpit and SeaweedFS. With no external
storage configuration, the wrapper wires an S3 bucket and profile-image serving
through the API. Mailpit captures mail instead of sending it to real recipients;
its UI defaults to `http://localhost:8025`. Use `MAIL_PROVIDER=ses` for AWS,
`smtp` for another SMTP server, or `disabled` to disable password reset.
Set all external storage credentials together; partial configuration fails early.
The API advertises feature availability so disabled integrations do not show
usable actions. Never enable local automatic bucket creation in production.

`SEARCH_ENABLED=true` starts Meilisearch; otherwise search is unavailable and
does not block the core application. Protect and migrate existing search data
with the instructions below before updating the search container.

`VIRUS_SCAN_ENABLED=true` starts ClamAV and
requires clean scans before uploads. Enabled scanners fail closed on errors.
When explicitly disabled, image validation/optimization remains enabled but
there is no malware scan. Production operators should enable scanning when their
upload policy requires it. A scanner's initial signature download can take time.

Set `NODESTATS_ENABLED=true` in `.env` to enable NodeStats container
monitoring. Follow the pairing instructions in [Observability](./docs/OBSERVABILITY.md).

The `migrate` service applies migrations before the backend starts. Database,
cache, and development service ports bind to loopback. See
[DATABASE.md](./docs/DATABASE.md) before upgrading an existing database.

```bash
pnpm dev:logs
pnpm dev:rebuild
pnpm dev:down
pnpm verify
pnpm audit --audit-level high
```

## Upgrading existing search indexes

The 1.57 image requires a database upgrade when reusing a Meilisearch 1.12
volume. Stop application writes, back up the search volume, and rehearse the
upgrade on a copy. Then recreate only `search_engine` once with the upgrade flag:

```bash
MEILI_UPGRADE_DB=true node infrastructure/compose.mjs production up --detach --wait search_engine
```

Use `development` in place of `production` for the development stack. Verify
that your indexes and queries work before resuming application writes. Keep
the old image and the volume backup for rollback. See the [Meilisearch upgrade guidance](https://www.meilisearch.com/blog/september-2026-updates#dumpless-upgrade-is-now-stable-v151).

## Docker storage

When PostgreSQL or Redis reports a disk write failure during startup, the Compose
wrapper flags it and points to the project logs. On Docker Desktop, check the
Linux VM disk allocation in Settings → Resources, including the disk image size
and location. The host can still have space while the VM disk is full. Preserve
the database and cache volumes when freeing space or increasing the allocation.
See [Docker Desktop settings](https://docs.docker.com/desktop/settings-and-maintenance/settings/).

## Production

Set a real application domain/URL, unique database/auth/search secrets, and only
the integrations you use. `LOCAL_SERVICES_ENABLED` never enables local providers
in production. Set `MAIL_PROVIDER` explicitly for production mail. For Cloudflare,
provide the account and scoped API token documented in
[CLOUDFLARE_TUNNEL.md](./CLOUDFLARE_TUNNEL.md), then run:

```bash
pnpm prod:tunnel:up
```

Use [RELEASES.md](./docs/RELEASES.md) for immutable prebuilt images and
[DATABASE.md](./docs/DATABASE.md) for backups and recovery. Use the pnpm Compose
wrapper for all environments; raw Compose lacks the derived configuration.
The proxy's public bind address is loopback by default; remote access is through
the configured tunnel. No developer account credentials are needed for local
email/password registration, reset, and profile uploads.

## Persistent terminal workspace with tmux

Install tmux using `brew install tmux` on macOS or your Linux package manager
(Windows developers can use WSL). Complete the normal `.env` setup first, then:

```bash
pnpm dev:up                    # Ensure Docker services are running and attach
pnpm dev:tmux                  # Reconnect, or start services and create workspace
pnpm dev:services:up           # Start services without tmux
pnpm dev:tmux --detached       # Start without attaching
pnpm dev:tmux --no-start       # Open panes for already-running services
pnpm dev:tmux:status
pnpm dev:tmux:stop             # Close this checkout's terminal workspace
```

The workspace contains a development shell and live backend/frontend logs.
Running the command again reconnects to the existing workspace. Each checkout
uses its own tmux socket; your personal tmux configuration and other projects
are unaffected. Run these commands from a terminal for interactive attachment.
With the default bindings, press `Ctrl-b`, then `d` to detach; `Ctrl-b`, then an
arrow key to change panes; or `Ctrl-b`, then `z` to zoom the active pane. Mouse
selection and scrolling are enabled. See the
[official tmux guide](https://github.com/tmux/tmux/wiki/Getting-Started).

Detaching keeps the shell and logs running. Stopping the workspace closes its
shell processes; Docker services keep running until `pnpm dev:down`. If a log
pane exits, its error remains visible: fix the service issue, then stop and
reopen the workspace. This is a local development tool, not a deployment or
production process supervisor. `pnpm dev:up` (and `start.sh`) now requires tmux. For automation or a
services-only workflow, use `pnpm dev:services:up`. Noninteractive `dev:up`
creates a detached workspace; `pnpm dev:up --detached` also avoids attachment.

The unit suite checks clone isolation and, when tmux is installed, starts two
real disposable workspaces to verify pane creation and independent cleanup.

## Products that can receive template updates

Use [Copier generation and updates](docs/TEMPLATE_UPDATES.md) to create new
products with a recorded upstream revision and reviewable future upgrades.
