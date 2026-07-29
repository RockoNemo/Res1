# Ultimate DM Companion

A single-page dungeon master toolkit built with React, TypeScript, Vite, and Tailwind CSS. Everything runs client-side and persists to your browser's local storage — no backend, no account, no setup.

## Features

- **Dashboard** — campaign overview, DM notes, next-session countdown, recent activity
- **Initiative Tracker** — drag-to-reorder turn order, HP/AC editing, conditions, death saves, legendary actions, combat log
- **Encounter Builder** — XP-budget difficulty calculator with a live monster picker that sends straight to the tracker
- **Bestiary** — searchable starter monster library plus a custom monster creator with JSON import/export
- **NPC Generator** — one-click NPCs (name, race, occupation, personality, ideal/bond/flaw, voice, secret) with per-field reroll and a saved roster
- **Loot & Treasure Generator** — individual coin rolls and full CR-tiered hoards (coins, gems, art objects, magic items)
- **Battle Map** — grid maps with draggable tokens, paintable fog of war, a measuring tool, and optional background images
- **Session Journal** — numbered session log with recaps, XP/loot awarded, and attendees
- **World Wiki** — interlinked lore pages using `[[Page Title]]` syntax with automatic backlinks
- **Random Tables** — quest hooks, rumors, weather, tavern/shop/settlement names, dungeon dressing, trap ideas
- **Rules Reference** — condition glossary, DC guidelines, cover, and resting rules
- **Dice Roller** — a persistent floating widget (quick dice, advantage/disadvantage, custom expressions, roll history) available on every page
- Multi-campaign support with full JSON backup/restore

## Development

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run lint      # run oxlint
```
