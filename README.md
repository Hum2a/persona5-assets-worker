# persona5-assets-api

Licence-gated Cloudflare Worker for the private `persona5-assets` R2 bucket, plus a Phantom Thieves–styled UI at `/`.

- **API host (workers.dev):** https://persona5-assets-api.humzab.workers.dev  
- **Custom domain:** https://p5.humza.website  
- **Package docs:** https://personaassets.humza.website  

## Endpoints

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| `GET` | `/` | No | Persona 5 styled SPA (asset explorer + API reference) |
| `GET` | `/health` | No | `{ "ok": true, "service": "persona5-assets-api" }` |
| `GET`/`HEAD` | `/v1/manifest` | Bearer | `manifest.json` from R2 |
| `GET`/`HEAD` | `/v1/file/<key>` | Bearer | Object under `assets/…` (Range supported) |

Send `Authorization: Bearer <LICENCE_KEY>`. The Worker compares against the `LICENCE_KEY` secret (timing-safe). Rate limits and (lack of) CORS are unchanged: **no CORS headers**, so browser clients must be same-origin (this UI) or use Node/scripts.

## Local development

```bash
npm install
npm --prefix frontend install
npm run build:ui          # Vite build → frontend/dist
npx wrangler dev          # serves Worker + assets
```

UI-only (mock explorer, no Worker):

```bash
npm run dev:ui
# open the Vite URL, click “Local mock only (dev-mock)”
```

`dev-mock` is a **frontend-only** unlock. It never authenticates to R2 and is not a real licence key.

Secrets for real API calls (gitignored):

```bash
# .dev.vars
LICENCE_KEY=...           # must match the deployed Worker secret
```

Never commit `LICENCE_KEY.txt`, `.dev.vars`, Persona images, models, or zips.

## Deploy (from your machine)

You need Cloudflare credentials for account `e6d408ebc85e159e6e22ee963641d342`, R2 bucket `persona5-assets`, and zone `humza.website`.

```bash
npm install
npm --prefix frontend install
npm run build:ui
npx wrangler secret put LICENCE_KEY   # once, if not already set
npx wrangler deploy
```

`wrangler.jsonc` includes:

- `workers_dev: true` — keeps `*.workers.dev` working  
- `routes: [{ pattern: "p5.humza.website", custom_domain: true }]` — attaches the custom domain on deploy  
- `assets.directory: ./frontend/dist` with `run_worker_first: ["/v1/*", "/health"]`  

If custom domain creation fails (DNS already present, permissions, etc.), add `p5.humza.website` under Workers → Settings → Domains & Routes in the dashboard, or remove a conflicting DNS record first.

## Explorer features

With a valid licence key (stored only in `localStorage`):

- Searchable / filterable gallery (game, category, character, type)
- Authenticated thumbnail fetch → blob URLs
- Full-size lightbox; model entries show metadata + download original
- Multi-select (checkboxes, Shift+click ranges, select all in filter)
- Persistent selection tray (`localStorage`)
- Export: JSON key list, selection manifest download, package/curl snippets, sequential downloads or client-side ZIP (`fflate`)

## Screenshots

See [`docs/screenshots/`](docs/screenshots/) (landing + explorer with mock data).
