# Vamlar

A modern 2026-grade Next.js frontend built from scratch with a backend-first architecture.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 + TypeScript strict mode
- Tailwind CSS v4
- TanStack Query v5
- Zod runtime API validation
- Vitest + Testing Library
- ESLint + Prettier

## Architecture

The app is intentionally thin. Backend services remain the source of truth for data.

- `src/app`: Routes, layout shell, metadata routes, global boundaries
- `src/features`: Feature modules (domain logic + API mapping + UI)
- `src/shared`: Cross-cutting libs, configs, reusable UI primitives
- `src/queries`: React Query hooks per backend endpoint group
- `src/widgets`: Composed page sections (header, footer)
- `src/test`: Test bootstrap

## Environment

Copy `.env.example` values into your local environment.

- `NEXT_PUBLIC_APP_URL`: Frontend public URL (example: `http://localhost:3000`)
- `API_URL`: Server-only backend origin. In production, set the Cloudflare Worker variable to `https://backend-lynue.vamlar.workers.dev` after the backend Worker is deployed.
- `NEXT_PUBLIC_API_URL`: Browser API path; keep this as `/api` so requests use the same-origin proxy.

## Scripts

- `npm run dev`: Start dev server
- `npm run lint`: Run ESLint
- `npm run typecheck`: Run TypeScript checks
- `npm run test`: Run unit tests
- `npm run build`: Build for production
- `npm run check`: Run lint + typecheck + test + build
- `npm run format`: Format all files

## Backend-first contract

Primary integration endpoints currently used:

- `GET /api/listings`
- `GET /api/listings/:slug`
- `GET /api/listings/sitemap`

Responses are validated with Zod before entering the UI layer.

## Production standards included

- Route-level error/loading boundaries
- Robots, sitemap, and web app manifest
- Open Graph and Twitter metadata
- CI workflow (`.github/workflows/ci.yml`)
- Typed HTTP client with timeout + consistent API errors

## Local run

1. Install dependencies:

```bash
npm install
```

2. Start app:

```bash
npm run dev
```

3. Verify full project quality:

```bash
npm run check
```

## Deploy to Cloudflare Workers

This Next.js app uses [vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) with Cloudflare's Vite plugin v2 and `cf` CLI. The generated Build Output is stored in `.cloudflare/output/`; Wrangler deploys the built Worker and retains dashboard-managed variables via `keep_vars`.

Cloudflare Workers Builds can keep its existing commands:

- **Build command:** `npx cf build`
- **Deploy command:** `npx cf deploy --prebuilt`
- **Root directory:** `/`

The `postinstall` script installs a local `cf` command shim. It delegates builds to Cloudflare's `cf` CLI and routes only `cf deploy --prebuilt` through `wrangler.jsonc`, so `keep_vars` protects dashboard-managed variables without changing Workers Builds settings. The `cf` CLI and Vite plugin versions in this project generate the bundle consumed by Wrangler. Do not use `--force`. Select a Workers Builds API token with permission to deploy the `lynue-webapp` Worker. `CLOUDFLARE_ACCOUNT_ID` is optional when the token identifies the account.

- Configure Worker runtime variables/secrets in Cloudflare: `API_URL` must point to the deployed backend Worker origin and that origin must serve JSON from `/health` and `/api/listings` (not a placeholder Worker). Set `RESEND_API_KEY` for transactional email and `INDEXNOW_KEY` if IndexNow is enabled.

Set optional `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` as build variables/secrets when needed. These values are compiled into the browser bundle; never put server secrets in `NEXT_PUBLIC_*` variables.

Push to `main` to trigger the Cloudflare build and deployment. For local deployment, run `npm run build:cloudflare` followed by `npm run deploy` (authenticate with Wrangler first). Check compatibility with `npm exec -- vinext check`; build output with `npx cf build`.
