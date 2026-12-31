# PROJECT_MAP.md

- `package.json` — Vite + React 19 + Tailwind CSS v4 + `google-play-scraper`
- `vite.config.js` — Vite config with `base: '/'` for `saieshdevidas.github.io`
- `scripts/sync-data.mjs` — Standalone sync engine for Play Store (`Nitro Gaming`) & YouTube (`Nitro` / `UCRU9cGwDacxRKegdMCMWT5g`)
- `src/data/apps.json` — Auto-synced live Play Store apps
- `src/data/youtube.json` — Auto-synced YouTube channel stats
- `src/App.jsx` — Main portfolio UI (Hero, Live Play Store Apps, YouTube Achievement Spotlight, Experience & Skills, Contact)
- `.github/workflows/auto-sync-deploy.yml` — Daily cron + push + manual workflow to sync data, commit changes, build, and deploy to GitHub Pages
