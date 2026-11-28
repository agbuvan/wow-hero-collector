# Heroes of Honor

Free browser hero-collector (repo: `wow-hero-collector`). Summon original champions, build a **5-hero** front/back party, and grind forever across **classic-style zone campaigns** (chained one-time quests with flavor sheets) and **relic dungeons** with **full auto + tap-to-skill** combat. Gold and XP come from quest clears, open-world wildlife hunts, and dungeon delves — leveling to 80 is intentionally slow. **Basic craft recipes** unlock from a **trainer per craft type** (Cloth, Leather, Mail, Plate, Weapons, Jewelry) for gold; **rarer patterns** still drop while grinding. The Forge splits craft menus by gear type. Enchant existing gear with mats. No stamina gate; enemy difficulty vs party readiness gates progress. No idle offline chest. Progress saves in `localStorage` — no account or paywall for MVP.

## Stack

- Next.js App Router + TypeScript + Tailwind
- Pure TS battle engine (deterministic seeded RNG)
- Client-only save (`hoh-save-v15`)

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
| `/play` | Bastion hub + zone board + crafting satchel |
| `/play/summon` | Summon Gate |
| `/play/roster` | Hero roster |
| `/play/team` | 5-slot formation |
| `/play/campaign` | Chained quests + open-world grind mats |
| `/play/dungeons` | Relic dungeons (level/GS gated, rare BiS) |
| `/play/forge` | Craft by gear type · grind recipes · enchant |
| `/play/trainer` | Craft trainers hub — one NPC per craft type |
| `/play/trainer/[craft]` | Buy that type’s basic patterns for gold |
| `/play/battle/[stageId]` | Auto + tap-to-skill battle (zones or dungeons) |

## IP

Original fantasy names, factions, and art. No Blizzard or Plarium marks, assets, or character names.
