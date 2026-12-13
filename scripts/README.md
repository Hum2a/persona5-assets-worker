# Scripts

Maintainer one-offs. They read gitignored secrets (`LICENCE_KEY.txt`, `UPLOAD_KEY.txt`) and must never be committed with keys or asset binaries.

| Script | Status | Notes |
|--------|--------|-------|
| `smoke-test.mjs` | Optional | Hits the live API with a local key + local `manifest.json` path. Hard-coded Windows package path — edit before running. |
| `upload.mjs` | **Historical** | Relied on a temporary `/v1/admin/upload` Worker route that has been removed. Prefer `wrangler r2 object put` for bucket writes. |

Default API host in these scripts is still `https://persona5-assets-api.humzab.workers.dev` (also available as [p5.humza.website](https://p5.humza.website)).
