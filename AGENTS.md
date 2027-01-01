# AGENTS.md — movie-feed-nuxt

## Stack

- **Nuxt 4** (app directory layout, `app/` not `pages/`)
- **TypeScript** strict, `typeCheck: true`
- **pnpm** 11 (workspace config in `pnpm-workspace.yaml`)
- **Vitest** 5 + `@nuxt/test-utils` (Nuxt environment) + `@vue/test-utils` + happy-dom
- **PWA**: `@vite-pwa/nuxt` (Workbox `generateSW`) + `public/manifest.json`
- No pre-commit hooks, no formatter besides ESLint

## Commands

| Command                                         | What it does                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------ |
| `pnpm install`                                  | Installs deps + runs `nuxt prepare` (generates `.nuxt/` types via postinstall) |
| `pnpm dev`                                      | Dev server at `http://localhost:3000`                                          |
| `pnpm build` / `pnpm generate` / `pnpm preview` | Standard Nuxt build/deploy commands                                            |
| `VERCEL=1 pnpm build`                           | Vercel preset build; emits `.vercel/output` (verify before Vercel changes)     |
| `pnpm lint`                                     | Runs `eslint` **then** `nuxt typecheck` (order matters)                        |
| `pnpm lint:js`                                  | ESLint only                                                                    |
| `pnpm lint:ts`                                  | `nuxt typecheck` only                                                          |
| `pnpm test:unit`                                | Runs Vitest once (`vitest run`)                                                |
| `pnpm test:unit:watch`                          | Runs Vitest in watch mode                                                      |

CI is split into reusable workflows (`lint.yml`, `unit-tests.yml`, `lighthouse.yml`) orchestrated by `ci.yml`, with a final `ci-success` job that gates on all three. The Lighthouse workflow builds the production app first (the mock server serves `.output/server/index.mjs`). No deploy step. Node version pinned via `.nvmrc` (`v24`); workflow actions use `actions/checkout@v7`, `pnpm/action-setup@v6`, `actions/setup-node@v7`.

| Command                                                     | What it does                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------- |
| `pnpm exec lhci autorun --config=lighthouserc.mobile.json`  | Mobile Lighthouse CI run against `scripts/lighthouse-server.mjs`  |
| `pnpm exec lhci autorun --config=lighthouserc.desktop.json` | Desktop Lighthouse CI run against `scripts/lighthouse-server.mjs` |

## Layout

- `app/` — Nuxt app layer (pages, components, composables, layouts, utils, assets)
- `server/api/v1/` — Nitro server routes
  - `index.ts` — placeholder endpoint returning 418
  - `programmes.get.ts` — list endpoint (SSR, returns enriched movie data without details)
  - `programmes/[mainId].get.ts` — detail endpoint (lazy, cached 24 hr), validates `mainId` is numeric
  - `health.get.ts` — liveness check (`no-store`)
  - `openapi.json.get.ts` — OpenAPI 3.1 document (`application/openapi+json`)
- `server/routes/` — Nitro top-level routes
  - `rss.get.ts` — RSS 2.0 feed (today's movies only, cached 30 min SWR)
  - `robots.txt.get.ts` — crawl rules, Content Signals, `Sitemap`, and `Agentmap` generated from `SITE_URL`
  - `sitemap.xml.get.ts` — sitemap with canonical homepage URL
  - `docs/api.get.ts` — lightweight HTML API docs
  - `auth.md.get.ts` — informational Markdown stating no authentication is required
  - `.well-known/api-catalog.get.ts` — RFC 9727 linkset (OpenAPI, docs, health)
  - `.well-known/ai-catalog.json.get.ts` — ARD manifest (API + Agent Skills)
  - `.well-known/agent-skills/index.json.get.ts` — Agent Skills index with SHA-256 digest
  - `.well-known/agent-skills/movie-feed-programmes/SKILL.md.get.ts` — skill Markdown artifact
- `server/middleware/` — `agent-headers.ts` (homepage `Link` + `Vary: Accept`), `agent-markdown.ts` (Markdown content negotiation on `/`)
- `server/utils/` — `agentDiscovery.ts` (discovery paths, Link header, URL/header helpers), `openapi.ts`, `accept.ts` (`prefersMarkdown`), `renderProgrammesMarkdown.ts`
- `server/agent-skills/movie-feed-programmes.ts` — skill name, description, and Markdown source used for the digest
- `app/utils/webmcp.ts` + `app/plugins/webmcp.client.ts` — optional WebMCP tools (`get_programmes`, `open_programme`) registered when `window.toolManager` or `document.modelContext` exists
- `shared/types/` — TypeScript types shared between app and server
- `public/` — PWA icons, manifest, favicon, `assets/bg.jpg`
- `vercel.json` — Vercel edge headers (replaces platform `Permissions-Policy`)
- `.github/workflows/` — reusable `lint.yml`, `unit-tests.yml`, and `lighthouse.yml` orchestrated by `ci.yml`
- `vitest.config.ts` — Vitest config (Nuxt environment; `app/**/*.test.ts` and `server/**/*.test.ts`)
- `scripts/lighthouse-server.mjs` — deterministic mock upstream + starts the production server for Lighthouse CI
- `lighthouserc.mobile.json` / `lighthouserc.desktop.json` — Lighthouse CI collect/assert/upload configs (budgets: mobile LCP < 2.5s, CLS < 0.1, TBT warn 300ms; desktop LCP < 1.5s, CLS < 0.1, TBT warn 150ms; reports go to gitignored `.lighthouseci/`)
- `app/config.ts` — API URIs, channel map, tick interval, site URL (currently `https://dev.ex-it.nl` for dev testing; change to `https://moviefeed.ex-it.nl` for production), cache duration constants; `NUXT_API_URI` / `NUXT_ASSET_URI` env overrides let `scripts/lighthouse-server.mjs` point the built server at its local mock upstream
- `app/utils/api/` — API client helpers; `app/composables/` — composables (`useNow.ts` shared clock; `useProgress.ts` composable returning a `progress` computed over it)
- `app/utils/getProgrammeUrl.ts` — builds app deep-link URLs (`SITE_URL/?movie=…&ch=…&ps=…&pe=…`) via `URL`/`searchParams`; used by `Sharer` and the RSS feed (`escapeXml`-wrapped there for the `&` separators)
- `app/utils/stripHtml.ts` — strips HTML tags from strings (used for API synopsis data)
- `app/utils/parseEpoch.ts` — parses epoch string to `Date | null`, returns `null` for invalid/missing input
- `app/utils/formatTime.ts` — formats `Date | number` to `HH:mm` (nl-NL, Europe/Amsterdam), returns `''` for invalid input
- `app/utils/formatDate.ts` — formats `Date | number` to weekday + day + month (nl-NL, Europe/Amsterdam), e.g. `dinsdag 29 september`, returns `''` for invalid input
- `app/assets/css/tokens.css` — design tokens (`:root` custom properties: colors, elevation, gradients, typography, spacing, radii, motion); imported first in `nuxt.config.ts` `css` array
- `app/components/MovieDetailModal.vue` — full-screen modal using `<dialog>` element for shareable deep links
- `app/components/Card/CardItem.vue` — list item wrapper; owns the ticking `passed` state via an optional `pe` prop

The `@/` path alias resolves to `app/` (Nuxt 4 default).

## Architecture

- **SSR for list**: `index.vue` fetches `/api/v1/programmes` with `useFetch` (no `server: false`, no `default` option — uses `pageData.value ?? fallback` in computed to avoid hydration mismatch; 10s abort timeout). The page renders both day-columns immediately with title, time, channel logo — no detail data.
- **Lazy details**: Clicking a movie fires `@open` on the Accordion → `MovieCardContent` calls `$fetch('/api/v1/programmes/:mainId')`. Details render on arrival with a loading state in between. Concurrent fetches for the same `main_id` within a card are deduplicated by its per-instance `pendingRequests` map, and each card has its own `AbortController` aborted on unmount (there is no cross-instance shared request map).
- **Shareable deep links**: `/?movie=<mainId>&ch=<ch_id>&ps=<epoch>&pe=<epoch>` opens a `MovieDetailModal` on top of the main page. The modal is controlled by the `movie` query param in `index.vue` (a watcher keyed on `main_id` drives the detail fetch, guarded by a sequence counter + `AbortController` so switching/closing ignores stale or late responses). Closing pushes `/` to history so back-button restores the modal. The `Sharer` component and the RSS feed both build these app URLs via `getProgrammeUrl`. The detail API response includes `linear[]` (upcoming broadcasts) which the modal filters by configured channels to show the next upcoming airing. The modal header shows the full broadcast date (`formatDate`); broadcasts that already ended get the `past` class (lighter text), computed once post-mount via an `isMounted`-gated check against `pe` — unlike the list's ticking `passed` state below.
- **Caching**: Route rules in `nuxt.config.ts` set SWR values (`/rss` 30 min, `/api/v1/programmes` 2 min via `cache: { swr: true, maxAge: 120, staleMaxAge: 120 }` → `s-maxage=120, stale-while-revalidate=120`, `/api/v1/programmes/**` 24 hr). `/_nuxt/**` (content-hashed bundles) gets immutable cache headers; `/assets/**` (verbatim `public/` files, never hashed) gets `max-age=0, must-revalidate` so file updates aren't pinned for a year. The list handler only sets `Cache-Control: no-store` when `log.success` is `false` (transient upstream error) so Nitro SWR and Vercel's edge never cache a failed payload; successful responses rely solely on the route rule. Detail and RSS endpoints use `defineCachedEventHandler` with `maxAge`/`staleMaxAge` values — no redundant `setHeader` calls. On Vercel, `nitro.future.nativeSWR: true` keeps routeRules `cache`/`swr` as runtime `Cache-Control` headers cached by Vercel's edge — without it Nitro maps legacy `cache.swr` to ISR routes with `expiration: false` (never revalidate); there is no persistent disk cache between serverless invocations. The home page (`/`) stays `no-store` (prevents Vercel edge from persisting stale ISR entries across deployments and keeps shareable query deep links fresh); SSR `/` hits the cached list route, so only the first cold request fetches the two upstream days. Locally, Nitro uses memory-only cache (`nitro.devStorage` in `nuxt.config.ts`); measured with a 300ms mock upstream, the first `/` took ~490ms with 2 upstream requests and the second took ~26ms with 0.
- **Security headers**: A `/**` catch-all routeRule sets `Permissions-Policy` to `camera=(), display-capture=(), fullscreen=(), geolocation=(), microphone=()`. `vercel.json` sets the same value at Vercel's edge, replacing the `attribution-reporting=()` header Vercel injects platform-wide — routeRules alone can't override that.
- **Error handling**: API utils (`getMovies`, `getDetails`) throw `Error` on failure (not returning `{ ok: false }`). `getProgrammes` uses `Promise.allSettled`, so one failed day still returns the other day's list — but with `log.success: false`, at which point `Card` shows its error state with a retry button instead of the list. `Card` shows a separate empty state when both days are empty. The RSS route lets upstream failures propagate (5xx) instead of serving an empty feed.
- **Performance / PWA shell**: `features.inlineStyles: true` inlines the global `tokens.css` + `main.css` into the SSR head so there is no render-blocking entry stylesheet (component styles are already inlined). All images use native `<img>` with direct TVgids CDN URLs (or local SVGs) — `@nuxt/image` was removed so no IPX route or Sharp/libvips server bundle is shipped (Nitro server build 22.88 MB → 1.51 MB; `.output/server` 24 MB → 2.4 MB). `@vite-pwa/nuxt` generates a Workbox service worker (`generateSW`, `registerType: 'autoUpdate'`) that precaches static app assets (`js,css,json,ico,png,svg,jpg,webp`); `navigateFallback: null` keeps navigations/SSR HTML network-only, `skipWaiting`/`clientsClaim`/`cleanupOutdatedCaches` handle updates, and `manifest: false` reuses `public/manifest.json`. `experimental.ssrStreaming` was measured (TTFB ~444ms → ~104ms, first chunk ~445ms → ~105ms) but did not lower LCP/FCP, so it remains disabled. `public/assets/bg.jpg` WebP/AVIF conversions were measured (24.6 KB → 22.5 / 12.1 KB) but did not improve LCP, so the original JPG is kept; `background-attachment: fixed` is already applied.
- **Passed state**: The `passed` CSS class is computed reactively in `Card/CardItem.vue` from a shared clock (`useNow` composable: module-scope ref + a single `rAF`/`setTimeout` chain, paused on `visibilitychange`), not from the server-provided `is_passed`. `CardItem` takes an optional `pe` prop and only reads the clock when it is present, so cards without `pe` (and the page/modal) don't re-render each tick (Vue 3.5 stable computed propagation). An `isMounted` ref (set in `onMounted`) gates the clock read so SSR and hydration both return `false`, preventing a hydration mismatch. `useProgress()` is a composable returning a `progress` computed over the same shared clock plus `updateProgress`, activated on mount, and no longer mutates `programme.is_passed`.
- **Agent discovery & content negotiation**: `server/middleware/agent-headers.ts` attaches `Link` discovery relations (`api-catalog`, `ai-catalog`, `describedby`, `service-desc`, `service-doc`) and merges `Vary: Accept` on `/` (including `?movie=...` deep links). `server/middleware/agent-markdown.ts` returns Dutch Markdown (times, channels, titles, deep links; no synopses) when `prefersMarkdown()` sees `Accept: text/markdown` winning over HTML; it fetches the cached `/api/v1/programmes` endpoint and sets `no-store` plus the same `Link`/`Vary` headers. Discovery files are plain server routes with no external dependencies; Agent Skills digest is computed with `node:crypto` from the exact `SKILL_MARKDOWN` string. `server/routes/robots.txt.get.ts` declares `Content-Signal: ai-train=no, search=yes, ai-input=yes`, `Sitemap`, and `Agentmap`, all derived from `SITE_URL` (as are sitemap, discovery documents, skill markdown, auth.md, OpenAPI server URL, RSS, and programme deep links). OAuth/OIDC metadata, OAuth Protected Resource Metadata, MCP Server Card, and DNS-AID are intentionally not published because the API is public/read-only and there is no auth or MCP server.

## Testing & Guardrails

- **Framework**: Vitest with the Nuxt environment via `defineVitestConfig` from `@nuxt/test-utils/config` (`vitest.config.ts`), plus `@vue/test-utils` and happy-dom for component tests.
- **Test files**: colocated with sources as `*.test.ts` under `app/` and `server/`. Use explicit imports from `'vitest'`.
- **No network in unit tests**: mock `fetch`/`$fetch` (or the module that calls them). CI must never depend on `https://json.tvgids.nl` or `https://tvgidsassets.nl` being up.
- **Config mocking**: utils import from `~/config` (`CHANNELS`, `TICK_TIME`, `SITE_URL`, etc.). Mock with `vi.mock('~/config')` or Nuxt test utils. `app/utils/api/getDetails.ts` imports `../../config` relatively — align imports or mock `fetch` only.
- **Tests gate every optimization**: a failing test blocks the change.
- **Measure every optimization**: verify before/after that each change is a real improvement; revert anything that doesn't measurably help. Measurement may use a temporary unit test or Playwright test, but all measuring/debugging code must be removed from the code and repo afterwards.
- **Performance budget (Lighthouse CI)**: mobile LCP < 2.5s / CLS < 0.1 / TBT warn < 300ms; desktop LCP < 1.5s / CLS < 0.1 / TBT warn < 150ms, run against deterministic mock upstream data (`scripts/lighthouse-server.mjs`). Catches regressions automatically in CI.
- **CI shape**: reusable `lint`, `unit-tests`, and `lighthouse` workflows called by `ci.yml`; each runs in parallel with its own checkout/install, and the final `ci-success` job (`if: always()`, `needs` all three) is the single required gate. Action versions are pinned at major `v7`/`v6`/`v7`.
- **Vercel production compatibility**: deployment runs on Vercel via Nuxt's auto-detected Nitro `vercel` preset (`VERCEL=1 pnpm build` emits `.vercel/output`; `.vercel` is gitignored). There is no deploy step in CI. Changes touching caching, PWA, or Nitro config must re-verify the Vercel preset build (static PWA assets present, zero legacy ISR routes, expected runtime cache headers, function size well under limits). `vercel.json` sets `Permissions-Policy` at the edge; production requires no env vars (`NUXT_API_URI`/`NUXT_ASSET_URI` are local mock overrides only).
- **`dev` branch workflow**: work on `dev`; no direct pushes to `main`.
- **Keep ESLint as sole formatter** — no Prettier or additional formatters.

## Notable

- **ESLint is the sole formatter** (`@antfu/eslint-config` with `formatters: true`, `vue: true`). VSCode: `editor.formatOnSave: false`, `source.fixAll.eslint` on save.
- **No `.env.example`** exists; `.env` files are gitignored but none committed.
- **Tests**: see Testing & Guardrails above; unit tests live under `app/**/*.test.ts` and `server/**/*.test.ts`. Agent-readiness routes have colocated tests covering sitemap, robots content, discovery headers/Vary merging, OpenAPI, health, docs, API catalog, ARD manifest, Agent Skills index/digest, Accept parsing, Markdown rendering, and WebMCP registration (all with stubbed handlers; no network).
- **Deployed on Vercel**; `vercel.json` overrides Vercel-edge `Permissions-Policy` header.
- External API: `https://json.tvgids.nl` (TVgids.nl JSON, Dutch TV listings); channel logos use `https://tvgidsassets.nl` directly.
- `.nuxtrc` is generated by Nuxt module setup tracking (contains the `@nuxt/test-utils` version marker) and should be committed (currently untracked until the branch is committed).
- `typescript` is on **v6** — check peer dep compatibility if adding new TS tooling.
