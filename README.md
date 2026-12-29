# Empire Index

Interactive atlas, chronological timeline scrubber, and cross-referenced historical database of **100 major world empires** spanning 4,500+ years across seven global regions.

Part of the [mainindex.fun](https://mainindex.fun) network (`hub id: empires`), with programmatically verified cross-index links to **Leader Index** and **Landmark Index**.

## Commands

```bash
npm install
npm run db         # Rebuild db/empires.sqlite and src/data/empires.json from db/seed/*.csv
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check
npm run lint       # oxlint on src and scripts
npm run test       # Vitest dataset & cross-link integrity tests
npm run build      # Typecheck + Vite client build + SSR prerender + sitemap/robots/404
```

## Architecture

- **Normalized SQLite seed:** `db/seed/regions.csv`, `eras.csv`, `governance_types.csv`, `collapse_causes.csv`, `empires.csv`, `empire_leaders.csv`, `empire_landmarks.csv`.
- **Verification script:** `scripts/build-db.mjs` uses Node 22 `node:sqlite`, enforces `FOREIGN KEY` and `CHECK` constraints, and validates every cross-link ID against sibling `Leader-Index/src/data/leaders.json` and `Landmark-Index/src/data/landmarks.json` when present on disk.
- **Interactive tools:** `EmpireTimelineScrubber` (`-2350` to `1991`), `PeakTerritoryComparer`, `EmpireMap` (Natural Earth `d3-geo`), `EmpireComparer`, and the searchable `/connections/` cross-index archive.
- **Static prerendering:** `scripts/prerender.mjs` emits HTML, canonical tags, OG/Twitter metadata, JSON-LD `@graph` (`Article` + `FAQPage` + `BreadcrumbList`), `sitemap.xml`, `robots.txt`, and `404.html`.

## Environment Variables

- `SITE_URL` (default `https://empireindex.mainindex.fun`)
- `VITE_MEDIA_URL` (optional R2 CDN base; target `https://empire.mainindex.fun`, bucket `empire-index-media`)
- `VITE_LEADER_SITE_URL` (default `https://leaderindex.mainindex.fun`)
- `VITE_LANDMARK_SITE_URL` (default `https://landmarkindex.mainindex.fun`)
- `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`

## License

MIT
