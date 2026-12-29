# AGENTS.md: Empire Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Do not merge unless Maciej says so.
- No secrets in git. Ask before spending credits, posting socially, deploying, or changing domains/DNS.
- Future AI media: no baked-in words/text in generated images; dark imperial obsidian backgrounds; check AI output by eye before uploading.
- Do not render external `<img>` or `<video>` tags until R2 media is provisioned (`src/lib/media.ts` returns `null` whenever `VITE_MEDIA_URL` is unset).

## This repo
Empire reference site, Vite + React + TS + Node 22 `node:sqlite`, deployed as static assets on Cloudflare Workers (`empire-index`).
- Hub id: `empires`
- Default `SITE_URL`: `https://empireindex.mainindex.fun`
- Target R2 bucket: `empire-index-media` (CDN: `https://empire.mainindex.fun`)
- Sibling cross-index URLs:
  - `VITE_LEADER_SITE_URL` (default `https://leaderindex.mainindex.fun`)
  - `VITE_LANDMARK_SITE_URL` (default `https://landmarkindex.mainindex.fun`)
- Theme: Regal Imperial Obsidian & Tyrian Gold (`#0d0a12` bg, `#16121f` surface, `#eab308` / `#f59e0b` gold, `#a855f7` / `#c084fc` Tyrian violet). Fonts: `Cinzel`, `Inter`, `JetBrains Mono`.

## Commands
- `npm run db` — Build `db/empires.sqlite` + `src/data/empires.json` from `db/seed/*.csv` (requires Node 22+ `node:sqlite`).
- `npm run dev` — Vite dev server.
- `npm run typecheck` — `tsc -b --noEmit`.
- `npm run lint` — `oxlint src scripts`.
- `npm run test` — Vitest unit & cross-link integrity checks.
- `npm run build` — `tsc -b && vite build && node scripts/prerender.mjs`.

## Database Schema
- Lookup tables (zero unused rows enforced): `regions` (7), `eras` (5), `governance_types` (6), `collapse_causes` (6).
- Core table: `empires` (100 major world empires with chronology, peak area, land %, peak population, capital coordinates, ideology, summary, governance note, legacy note, Wikipedia slug).
- Cross-link tables:
  - `empire_leaders`: `empire_id, leader_id, leader_name, relation_type, note, has_image`
  - `empire_landmarks`: `empire_id, landmark_id, landmark_name, city, relation_type, note, has_image`

## Cross-Index Sync Rules
- `scripts/build-db.mjs` reads sibling `../Leader-Index/src/data/leaders.json` and `../Landmark-Index/src/data/landmarks.json` (when present on disk) to validate 100% of `leader_id` and `landmark_id` values and sync `has_image` against actual `.jpg` files in those repos.
- Whenever Leader Index or Landmark Index renames or removes entries, re-run `npm run db && npm run test` here.
- Build-time env: `SITE_URL`, `VITE_MEDIA_URL`, `VITE_LEADER_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`.
