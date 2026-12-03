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

Copy `.env.example` values into your real environment.

- `NEXT_PUBLIC_APP_URL`: Frontend public URL (example: `http://localhost:3000`)
- `NEXT_PUBLIC_API_URL`: Backend base URL (example: `http://localhost:8080`)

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

This Next.js app uses [vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), Cloudflare's recommended path for running Next.js on Workers.

For Cloudflare Workers Builds, connect this repository and set the production branch to `main`. In **Settings > Build**:

- Leave **Build command** empty. Do not use `npx cf build`: it detects the `next` dependency and runs `next build`, which does not produce the Worker build output.
- Set **Deploy command** to `npm run deploy`. vinext builds the app and deploys it to the Worker named `lynue-webapp`.
- Set `CLOUDFLARE_ACCOUNT_ID` in build variables. Configure a Workers Build API token with **Edit Cloudflare Workers** permission if the managed token is not available to the deploy command.
- Configure Worker runtime variables/secrets in Cloudflare: `API_URL` is required; set `RESEND_API_KEY` for transactional email and `INDEXNOW_KEY` if IndexNow is enabled.

Set optional `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` as build variables/secrets when needed. These values are compiled into the browser bundle; never put server secrets in `NEXT_PUBLIC_*` variables.

Push to `main` to trigger the Cloudflare build and deployment. For local deployment, run `npm run deploy` (authenticate with `cf auth login` first). Check compatibility and build without deploying with `npm exec -- vinext check` and `npm run build:vinext`.
