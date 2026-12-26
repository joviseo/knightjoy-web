# KnightJoy — landing page (D-10)

Static marketing site for **KnightJoy** (a tiny knight dog for your desktop — built for AI coding sessions).
Pure HTML/CSS/JS: the pixel puppy *Joy* is drawn at runtime on a `<canvas>` (no image assets, no runtime dependencies).

## Run / build

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # -> dist/ (static; can be served by any host, Vercel, GitHub Pages…)
```

Requires Node 18+ (built with Vite 6, tested on Node 22).

`base: './'` in `vite.config.js`, so `dist/` works at any path.

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | All sections: Hero · Live preview · Works with · Features · Pricing · FAQ · Footer. Copy is localized via `data-i18n` keys (EN default). |
| `src/joy.js` | Original pixel-art renderer for **Joy**: 64×56 logical grid (10× scale → 640×560), knight helmet with visor/plume, crimson cape, heater shield, tail, ears, eyes. States: `idle`, `thinking`, `typing`, `done`, `luck` + pat hearts, eye-follow, hover wag. |
| `src/main.js` | Hero auto-cycling demo, live preview state buttons, speech bubbles, EN/KO toggle (persisted in `localStorage: knightjoy-lang`). |
| `src/i18n.js` | EN + KO copy for every element and bubble. |
| `src/style.css` | Dark "night desk" theme, pixel display fonts, responsive layout (desktop 1440 → mobile 390). |
| `src/assets/fonts/` | Self-hosted OFL fonts: Press Start 2P + Pixelify Sans (licenses included). |
| `public/` | `favicon.svg`, `og-image.png` (1200×630), `robots.txt`. |

## Waitlist CTA

Every `[data-waitlist]` button points at the Polar **$0** checkout link for
*KnightJoy — Launch Waitlist (Early-Bird)*:

`https://buy.polar.sh/polar_cl_G2iauiTw5FvYXRfNBrB4Nmp02tDyLW8xvkdHD0FNy1w`

It is set in `index.html` (no-JS fallback) and re-applied in `src/main.js` (`WAITLIST_URL`).

## Verify (local)

```bash
npm run build
cd dist && python3 -m http.server 4173 --bind 127.0.0.1
# then check the page in a browser: console errors 0, no horizontal overflow at 1440/390, EN/KO toggle, live states, pat
```

Verification screenshots and `report.json` are kept locally and are not committed (`verify/` is in `.gitignore`).

## Notes

- Not affiliated with Anthropic, OpenAI or Cursor — the page says so in Works-with / FAQ / footer and uses only nominative text ("Works with Claude Code CLI, Codex CLI, Cursor").
- `sa-ju.co.kr` appears once as a natural inline link in the optional **Daily Luck** feature card.
- Deployed at https://knightjoy-web.vercel.app (Vercel, Vite, output `dist`).
