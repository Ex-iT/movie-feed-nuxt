[![ci](https://github.com/Ex-iT/movie-feed-nuxt/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ex-iT/movie-feed-nuxt/actions/workflows/ci.yml)
[![Vercel](https://vercelbadge.vercel.app/api/ex-it/movie-feed-nuxt)](https://moviefeed.ex-it.nl/)

# Moviefeed

Daily overview of movies on Dutch TV. Lists today's and tomorrow's films from the major Dutch channels, sourced from [TVgids.nl](https://www.tvgids.nl/). Works as a PWA — installable on mobile, supports native sharing via the Web Share API.

## Stack

| Layer     | Technology                                         |
| --------- | -------------------------------------------------- |
| Framework | [Nuxt 4](https://nuxt.com/) with Nitro server      |
| Language  | TypeScript (strict, `typeCheck: true`)             |
| Bundler   | Vite                                               |
| Server    | Nitro 2 (runs on Vercel)                           |
| UI        | Vue 3, CSS custom properties                       |
| Images    | Native `<img>` (direct TVgids assets CDN)          |
| PWA       | `@vite-pwa/nuxt` (Workbox service worker)          |
| Testing   | Vitest + `@nuxt/test-utils` + Vue Test Utils       |
| Linting   | ESLint via `@antfu/eslint-config` (sole formatter) |

## Architecture

Movie listings are **server-side rendered** (SSR) — the page arrives with both columns of movies, titles, times, and channel logos already in the HTML. No client fetch needed for the initial view.

Clicking a movie title triggers a lazy fetch for the detail data (description, image, rating, metadata, kijkwijzer). The accordion shows a loading state while it arrives.

### API endpoints

| Route                            | Caching    | Purpose                                                                         |
| -------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `/`                              | `no-store` | SSR page. Uses `useFetch` for programme list. Supports `Accept: text/markdown`. |
| `GET /api/v1/programmes`         | 2 min SWR  | Enriched list (no details). Called from `useFetch` during SSR.                  |
| `GET /api/v1/programmes/:mainId` | 24 hr SWR  | Single movie details. Called on-demand from `MovieCardContent`.                 |
| `GET /rss`                       | 30 min SWR | RSS 2.0 feed of today's movies.                                                 |
| `GET /api/v1/health`             | `no-store` | Liveness check (`{ status: 'ok', service: 'movie-feed' }`).                     |
| `GET /api/v1/openapi.json`       | 1 hr       | OpenAPI 3.1 description of the public API.                                      |

### Agent & API discovery

| Route                                                      | Purpose                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `/robots.txt`                                              | Crawl rules, `Content-Signal: ai-train=no, search=yes, ai-input=yes`, `Sitemap`, `Agentmap` |
| `/sitemap.xml`                                             | Canonical homepage URL                                                                      |
| `/.well-known/api-catalog`                                 | RFC 9727 linkset pointing at OpenAPI, docs, and health (`application/linkset+json`)         |
| `/.well-known/ai-catalog.json`                             | ARD manifest listing the API and Agent Skills index                                         |
| `/.well-known/agent-skills/index.json`                     | Agent Skills discovery index with SHA-256 digest                                            |
| `/.well-known/agent-skills/movie-feed-programmes/SKILL.md` | Skill instructions for agents using the MovieFeed API                                       |
| `/docs/api`                                                | Lightweight human-readable API documentation                                                |
| `/auth.md`                                                 | Informational document stating that no authentication is required                           |

The homepage sends discovery `Link` headers (`api-catalog`, `ai-catalog`, `describedby`, `service-desc`, `service-doc`) and `Vary: Accept`. Requests to `/` with `Accept: text/markdown` receive a Dutch Markdown listing (times, channels, titles, and deep links) instead of the SSR HTML. Phase 3 also registers optional browser WebMCP tools (`get_programmes`, `open_programme`) when `window.toolManager` or `document.modelContext` is available. Absolute URLs in `robots.txt`, sitemap, discovery documents, OpenAPI, RSS, skill markdown, auth.md, and deep links all derive from `SITE_URL` in `app/config.ts` (currently set to `https://dev.ex-it.nl` for testing).

## Features

- **Today / tomorrow** split into two side-by-side columns (stacked on mobile)
- **Channel logos** from TVgids assets CDN
- **Live progress bar** on currently-airing movies
- **Lazy details** with loading state — synopsis, year, rating, kijkwijzer icons, IMDb / YouTube links
- **PWA** — installable on mobile homescreen (manifest + icons); a Workbox service worker precaches static app assets for repeat opens (SSR HTML stays network-only)
- **Native share** via Web Share API (Android/iOS)
- **Shareable deep links** — open a movie detail modal directly via URL (`/?movie=<id>&ch=<id>&ps=<epoch>&pe=<epoch>`)
- **Dutch language** UI (nl-NL locale, Europe/Amsterdam timezone)

## Development

```bash
pnpm install           # install deps + generate .nuxt/ types
pnpm run dev           # http://localhost:3000
```

### Production build

```bash
pnpm run build        # production build
pnpm run generate     # static generation
pnpm run preview      # preview production build
```

### Vercel deployment

Production runs on Vercel via Nuxt's auto-detected Nitro `vercel` preset (`VERCEL=1 pnpm build` emits `.vercel/output`; no custom build command needed). Use Node.js 24.x in the Vercel project to match `.nvmrc`. `vercel.json` sets the edge `Permissions-Policy` header, and `nitro.future.nativeSWR: true` keeps caching as runtime `Cache-Control` headers (`s-maxage` + `stale-while-revalidate`) instead of legacy ISR routes. The static output includes the service worker, manifest/icons, `_nuxt/**`, and `assets/**`. No environment variables are required in production; optional `NUXT_API_URI` / `NUXT_ASSET_URI` overrides are for local mock upstreams only (used by `scripts/lighthouse-server.mjs`).

### Linting

```bash
pnpm run lint         # eslint → nuxt typecheck
pnpm run lint:js      # eslint only
pnpm run lint:ts      # nuxt typecheck only
```

### Unit tests

```bash
pnpm run test:unit         # Vitest run once
pnpm run test:unit:watch   # Vitest watch mode
```

### Lighthouse CI

```bash
pnpm run build
pnpm exec lhci autorun --config=lighthouserc.mobile.json
pnpm exec lhci autorun --config=lighthouserc.desktop.json
```

CI runs separate reusable workflows for lint (`lint.yml`), unit tests (`unit-tests.yml`), and Lighthouse/build (`lighthouse.yml`), orchestrated by `ci.yml` with a final `ci-success` gate; no deploy step. Node 24 is pinned via `.nvmrc`, and the Lighthouse mock upstream is `scripts/lighthouse-server.mjs` (no external network needed).
