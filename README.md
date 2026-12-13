<div align="center">

# TAKE YOUR HEART

### persona5-assets-api

Licence-gated Cloudflare Worker for the private **persona5-assets** R2 vault — bearer auth, range requests, rate limits, and a Phantom Thieves–styled explorer at `/`.

[![Live](https://img.shields.io/badge/live-p5.humza.website-e60012?style=for-the-badge&labelColor=0a0a0a)](https://p5.humza.website)
[![Worker](https://img.shields.io/badge/worker-persona5--assets--api-ff0033?style=for-the-badge&labelColor=0a0a0a)](https://persona5-assets-api.humzab.workers.dev)
[![R2](https://img.shields.io/badge/R2-persona5--assets-f6821f?style=for-the-badge&labelColor=0a0a0a)](https://developers.cloudflare.com/r2/)
[![npm](https://img.shields.io/npm/v/@hum2a/persona5-assets?style=for-the-badge&color=cb3837&labelColor=0a0a0a)](https://www.npmjs.com/package/@hum2a/persona5-assets)
[![Docs](https://img.shields.io/badge/docs-personaassets-111111?style=for-the-badge&labelColor=0a0a0a)](https://personaassets.humza.website)

**Live UI** · [p5.humza.website](https://p5.humza.website)  
**workers.dev** · [persona5-assets-api.humzab.workers.dev](https://persona5-assets-api.humzab.workers.dev)  
**Package docs** · [personaassets.humza.website](https://personaassets.humza.website)

</div>

---

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    BROWSER["Browser SPA<br/>p5.humza.website"]
    CLI["@hum2a/persona5-assets<br/>CLI / Node"]
    CURL["curl / scripts"]
  end

  subgraph Worker["Cloudflare Worker · persona5-assets-api"]
    STATIC["Static assets<br/>frontend/dist"]
    HEALTH["/health"]
    AUTH["Bearer licence check<br/>timing-safe SHA-256"]
    RL_OK["API_LIMITER<br/>1000 / 60s / IP"]
    RL_FAIL["AUTH_FAIL_LIMITER<br/>20 / 60s / IP"]
    API["/v1/manifest<br/>/v1/file/…"]
  end

  R2[("R2 · persona5-assets<br/>manifest.json + assets/*")]

  BROWSER -->|"same-origin GET /"| STATIC
  BROWSER -->|"Bearer → /v1/*"| AUTH
  CLI --> AUTH
  CURL --> AUTH
  BROWSER -.-> HEALTH
  CURL -.-> HEALTH

  AUTH -->|"invalid"| RL_FAIL
  AUTH -->|"valid"| RL_OK
  RL_OK --> API
  API --> R2
  STATIC -.->|"SPA fallback"| BROWSER
```

| Binding | Role |
|--------|------|
| `BUCKET` | Private R2 bucket `persona5-assets` |
| `ASSETS` | Built SPA from `frontend/dist` (`not_found_handling: single-page-application`) |
| `API_LIMITER` | Successful-auth traffic: **1000** requests / **60s** per IP |
| `AUTH_FAIL_LIMITER` | Failed auth: **20** attempts / **60s** per IP |
| `LICENCE_KEY` | Worker secret (never committed) |

`run_worker_first: ["/v1/*", "/health"]` — API and health always hit the Worker; everything else is static-first.

---

## Endpoint reference

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| `GET` | `/` | None | Phantom Thieves SPA (landing, endpoint cards, licence-gated explorer) |
| `GET` | `/health` | None | `{ "ok": true, "service": "persona5-assets-api" }` |
| `GET` / `HEAD` | `/v1/manifest` | Bearer | Full `manifest.json` from R2 (`cache-control: private, no-store`) |
| `GET` / `HEAD` | `/v1/file/<key>` | Bearer | One object. Key **must** start with `assets/`. Supports `Range`, `ETag` / `304`, `x-sha256` |

### Quick curls

```bash
# Liveness (no key)
curl https://p5.humza.website/health

# Manifest
curl -H "Authorization: Bearer $P5_ASSETS_KEY" \
  https://p5.humza.website/v1/manifest -o remote-manifest.json

# One file (Range-friendly)
curl -H "Authorization: Bearer $P5_ASSETS_KEY" \
  -H "Range: bytes=0-1023" \
  "https://p5.humza.website/v1/file/assets/art/…" -o chunk.bin
```

### Errors

| Status | When |
|--------|------|
| `401` | Missing / invalid Bearer token (`WWW-Authenticate: Bearer realm="persona5-assets"`) |
| `400` | Bad key encoding, `..` traversal, or key not under `assets/` |
| `404` | Unknown route, missing object, or empty bucket manifest |
| `405` | Non-`GET`/`HEAD` on API routes |
| `429` | Rate limited (`Retry-After: 10` success path, `60` auth-fail path) |

**No CORS headers.** Browser clients must be same-origin (this UI) or call from Node / scripts with a bearer token.

---

## Authentication

Send the personal licence key on every `/v1/*` request:

```http
Authorization: Bearer <LICENCE_KEY>
```

- Compared against the Worker secret `LICENCE_KEY` with **SHA-256 + `timingSafeEqual`** (constant-time on digests).
- Store the key in `.dev.vars` / `LICENCE_KEY.txt` locally (both gitignored), or as `P5_ASSETS_KEY` for the npm package / CLI.
- The explorer keeps the key in **`localStorage` on this device only** and only sends it to this Worker.
- Never commit, paste into issues, or print the key in logs.

---

## Local development

```bash
# Root tooling (wrangler)
npm install

# UI
cd frontend
npm install
cd ..

# Build SPA → frontend/dist, then run Worker + assets together
npm run build:ui
npx wrangler dev
```

UI-only (Vite, mock explorer — no Worker / R2):

```bash
npm run dev:ui
# open the Vite URL → “Local mock only (dev-mock)”
```

`dev-mock` is a **frontend-only** unlock. It never authenticates against R2 and is **not** a real licence key.

Secrets for real API calls (gitignored):

```bash
# .dev.vars
LICENCE_KEY=…    # must match the deployed Worker secret
```

| Script | Purpose |
|--------|---------|
| `npm run build:ui` | Typecheck + Vite production build → `frontend/dist` |
| `npm run dev:ui` | Vite only (mock-friendly) |
| `npm run dev` | `build:ui` then `wrangler dev` |
| `npm run deploy` | `build:ui` then `wrangler deploy` |

Hard rules: never commit `LICENCE_KEY.txt`, `UPLOAD_KEY.txt`, `.dev.vars`, Persona images, models, or zips (`assets/` is gitignored).

---

## Deploy

You need Cloudflare credentials for account `e6d408ebc85e159e6e22ee963641d342`, R2 bucket `persona5-assets`, and zone `humza.website`.

```bash
npm install
cd frontend && npm install && cd ..
npm run build:ui
npx wrangler secret put LICENCE_KEY   # once, if not already set
npx wrangler deploy
```

`wrangler.jsonc` ships with:

- `workers_dev: true` — keeps `*.workers.dev` alive  
- `routes: [{ pattern: "p5.humza.website", custom_domain: true }]` — attaches the custom domain on deploy  
- `assets.directory: ./frontend/dist` with `run_worker_first: ["/v1/*", "/health"]`  
- Observability + traces enabled  

If custom-domain creation fails (DNS already present, permissions, etc.), add `p5.humza.website` under **Workers → Settings → Domains & Routes**, or clear a conflicting DNS record first.

> Docs-only changes do **not** need a redeploy. Ship UI/Worker changes with the build + deploy flow above.

---

## Explorer features

Live at [p5.humza.website](https://p5.humza.website) after unlocking with a valid licence key:

| Feature | Detail |
|---------|--------|
| Filters | Search + game / category / character / type (`art` \| `model`) |
| Thumbnails | Authenticated fetch → blob URLs (never public) |
| Lightbox | Full-size art preview; models show metadata + download original |
| Multi-select | Checkboxes, Shift+click ranges, select-all in current filter |
| Selection tray | Persists paths in `localStorage` across reloads |
| Exports | JSON key list, selection manifest, package / curl snippets |
| Downloads | Sequential files or client-side ZIP via [`fflate`](https://github.com/101arrowz/fflate) |

---

## Screenshots

Mock-data captures (placeholder SVG tiles — not real Persona artwork). Full notes in [`docs/screenshots/`](docs/screenshots/).

| Landing | Explorer | Lightbox |
|:-------:|:--------:|:--------:|
| ![Landing](docs/screenshots/landing.png) | ![Explorer](docs/screenshots/explorer.png) | ![Lightbox](docs/screenshots/lightbox.png) |

---

## Related projects

| Project | Link |
|---------|------|
| npm package `@hum2a/persona5-assets` | [npmjs.com/package/@hum2a/persona5-assets](https://www.npmjs.com/package/@hum2a/persona5-assets) |
| Package API & CLI docs | [personaassets.humza.website](https://personaassets.humza.website) |
| Motion specimen playground | [playground.humza.website](https://playground.humza.website) |
| Humza | [humza.website](https://humza.website) |

The npm package ships **manifest + query/CLI only** — no images or models. Downloads go through this Worker with `P5_ASSETS_KEY` (optional `P5_ASSETS_URL`, defaulting to the workers.dev host).

---

## Licence & notice

Personal, non-commercial use only. Artwork and models are © ATLUS / SEGA / P-Studio. The licence key is personal — never share it. This Worker and UI are a fan project and are not affiliated with ATLUS or SEGA.
