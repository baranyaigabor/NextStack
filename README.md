<div align="center">
  <img src="nextstack_logo.svg" width="128" height="128" alt="NextStack logo" />
  <h1>NextStack</h1>
  <p><strong>A TypeScript starter for web, mobile, and desktop apps with one backend.</strong></p>
  <p>Start with a Next.js web app, a NestJS API, and accounts backed by PostgreSQL.<br />
  Add an Expo or Electron client when your product needs one.</p>
  <p>
    <a href="https://github.com/baranyaigabor/NextStack/actions/workflows/ci.yml"><img src="https://github.com/baranyaigabor/NextStack/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status on main" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 22" />
    <img src="https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white" alt="pnpm 11" />
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white" alt="NestJS 12" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
    <img src="https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white" alt="Expo 58" />
    <img src="https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white" alt="Electron 45" />
    <img src="https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" />
  </p>
  <p>
    <a href="#quick-start">Quick start</a> ·
    <a href="#what-you-get">What you get</a> ·
    <a href="#repository-layout">Repository layout</a> ·
    <a href="#common-commands">Commands</a> ·
    <a href="#guides">Guides</a>
  </p>
</div>

## Quick start

Install Docker with Compose v2.20+, the Node.js version in [`.node-version`](.node-version),
and the pnpm version in [`package.json`](package.json). The `./start.sh` command
also requires tmux.

```sh
git clone https://github.com/baranyaigabor/NextStack.git
cd NextStack
./start.sh
```

Open the URL printed during setup. The first run creates a private `.env` with
unique secrets and local ports, installs dependencies, and starts the Docker
stack with a tmux session for your shell and service logs.

Each initialization also pins the latest stable cloudflared image in both Compose
files. If the lookup fails, setup warns and keeps the existing pins; rerun
`pnpm project:init` to retry.

For a setup without tmux, follow [Getting started](GETTING_STARTED.md#quick-start).
To create a product that can pull future template updates, use [Copier](docs/TEMPLATE_UPDATES.md).

## What you get

| Area               | Included                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Web and API        | Next.js, NestJS, OpenAPI, and shared Zod schemas with a typed client                                     |
| Accounts           | Better Auth with email and password, sessions, profile images, and optional social sign-in               |
| Data and jobs      | PostgreSQL with Drizzle migrations, Redis, and BullMQ                                                    |
| Local development  | Docker Compose, captured email in Mailpit, and S3-compatible storage in SeaweedFS                        |
| Mobile and desktop | Expo for iOS and Android, and Electron for a packaged desktop app                                        |
| Deployment         | Separate production Compose setup, GitHub Actions checks, and a workflow for publishing container images |

Stripe, Turnstile, Meilisearch, ClamAV, Cloudflare Tunnel, and NodeStats are
configurable per deployment. See the [feature inventory](docs/FEATURES.md)
for defaults and required credentials.

## Repository layout

| Path                               | Start here to change                                      |
| ---------------------------------- | --------------------------------------------------------- |
| [`frontend/src`](frontend/src)     | Web pages, forms, and components                          |
| [`backend/src`](backend/src)       | API routes, authentication, storage, and queues           |
| [`shared/src`](shared/src)         | Schemas and contracts used across the workspace           |
| [`apps/expo-app`](apps/expo-app)   | The Expo app and its authentication flow                  |
| [`desktop`](desktop)               | Electron packaging, app links, and secure session storage |
| [`infrastructure`](infrastructure) | Setup, Compose commands, database tools, and test runners |

## Common commands

| Command                 | Purpose                                                          |
| ----------------------- | ---------------------------------------------------------------- |
| `pnpm dev:up`           | Start development services and attach to tmux                    |
| `pnpm dev:services:up`  | Start development services without tmux                          |
| `pnpm dev:logs backend` | Read backend logs                                                |
| `pnpm dev:down`         | Stop the development stack                                       |
| `pnpm project:doctor`   | Check local configuration and Docker                             |
| `pnpm verify`           | Run formatting, type, lint, API contract, test, and build checks |
| `pnpm prod:up`          | Build and start the configured production stack                  |

## Guides

- **Set up or extend the app** — [Getting started](GETTING_STARTED.md), [API contract](docs/API_CONTRACT.md), [Template updates](docs/TEMPLATE_UPDATES.md)
- **Build native clients** — [Native authentication](docs/NATIVE.md), [Expo](docs/EXPO.md), [Electron](docs/ELECTRON.md)
- **Ship and operate** — [Releases](docs/RELEASES.md), [Database](docs/DATABASE.md), [Cloudflare Tunnel](CLOUDFLARE_TUNNEL.md), [Observability](docs/OBSERVABILITY.md)
- **Test and integrate** — [Testing](docs/TESTING.md), [Billing and background jobs](docs/BILLING.md)
