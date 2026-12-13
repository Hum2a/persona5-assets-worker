# Screenshots

Visual reference for the Phantom Thieves UI at [p5.humza.website](https://p5.humza.website).

Captured from the local Vite preview with the frontend-only **`dev-mock`** unlock (placeholder SVG tiles — **not** real Persona artwork, and **not** authenticated against R2).

| File | What it shows |
|------|----------------|
| [`landing.png`](./landing.png) | Hero / calling-card landing + health badge |
| [`explorer.png`](./explorer.png) | Licence-unlocked gallery, filters, multi-select tray |
| [`lightbox.png`](./lightbox.png) | Full-size lightbox with metadata / download |

```text
docs/screenshots/
├── landing.png     # 1440×900
├── explorer.png    # 1440×900
├── lightbox.png    # 1440×900
└── README.md
```

To refresh after UI changes:

```bash
cd frontend
npm install
npm run dev
# unlock with “Local mock only (dev-mock)”, then capture at 1440×900
```

Never commit real asset images, models, or zips into this folder — mock tiles only.
