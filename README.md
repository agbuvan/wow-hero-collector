# Heroes of Honor

Free browser hero-collector (repo: `wow-hero-collector`). Summon original champions, build a **5-hero** front/back party, and clear a **10-quest** campaign with **full auto + tap-to-skill** combat. Gold comes from quest clears and kill bounties — no idle offline chest. Progress saves in `localStorage` — no account or paywall for MVP.

## Stack

- Next.js App Router + TypeScript + Tailwind
- Pure TS battle engine (deterministic seeded RNG)
- Client-only save (`hoh-save-v1`)

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Routes

| Path | Screen |
|------|--------|
| `/` | Branded landing |
| `/play` | Bastion hub + quest board |
| `/play/summon` | Summon Gate |
| `/play/roster` | Hero roster |
| `/play/team` | 5-slot formation |
| `/play/campaign` | 10 campaign quests |
| `/play/battle/[stageId]` | Auto + tap-to-skill battle |

## IP

Original fantasy names, factions, and art. No Blizzard or Plarium marks, assets, or character names.
