# SquareOne — Voice-First Chess Opening Coach

SquareOne is an interactive, front-end-only chess opening trainer powered by **Stockfish 17.1 WASM**, the **Lichess ECO A00–E99 opening dataset**, the **Lichess Opening Explorer API**, and **Coach Aria** (a voice-first AI chess teacher using the Web Speech API).

## Key Features
- **Voice-First Coaching ("Coach Aria"):** Speaks warm 1–3 sentence move instructions, reactions, and opponent plans aloud with karaoke word-by-word caption highlighting, interactive chess-term popovers with mini board diagrams, speed/pitch sliders, voice selection, and replay.
- **Learn Mode with Numbered Cases:** Teaches up to 6–8 common opponent replies per opening as numbered Cases (ordered by Lichess popularity, with rare sidelines marked `Rare`), blinking `FROM`/`TO` square cues (`Off` / `Light` / `Full`), automatic opposite-side replies with smooth piece animations, and green/red move flash feedback.
- **Practice & Mixed Practice:** Hides cues by default, offers progressive 3-stage hints (`Piece` → `Square` → `Full move`), scores runs, tracks mastery per case and opening, and supports randomized Mixed Practice across cases.
- **Think Freely (Sandbox):** Move pieces for both sides to test ideas with live Advantage bar, Top 3 Best Moves, Lichess Win/Draw/Loss stats, Undo/Redo, `"Opening pos"`, and `"What is the idea here?"` spoken guidance.
- **Play vs Bot:** Full games against Stockfish WASM (Strength 1–20) with mistake detection and `"Take back move"`.
- **Progress & Review Mistakes:** Local-first persistence (`StorageService` interface ready for cloud sync), daily accuracy chart, streaks, JSON backup export/import, and interactive `"Review Mistakes"` replay.
- **Responsive & PWA Ready:** Desktop 3-column workspace (with Focus Mode and collapsible sidebars), mobile board-first layout with bottom tabs, dark/light themes, 4 board themes, and 3 SVG piece sets.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`
- **Chess Rules:** `chess.js`
- **Engine:** Single-threaded Stockfish 17.1 WASM (`stockfish-lite-single`) in a Web Worker (works on static hosts without COOP/COEP headers)
- **PWA:** `vite-plugin-pwa`
- **Tests:** Vitest

## Setup & Commands

```powershell
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests
npm test

# Typecheck & build production bundle (dist/)
npm run build

# Preview production build locally
npm run preview
```

### Refreshing the Bundled ECO Dataset (Optional)
```powershell
node scripts/fetch-eco.mjs
```

## Deployment (Static Hosting)
SquareOne builds to a static `dist/` folder and requires **no backend** or custom COOP/COEP headers:
- **Vercel / Netlify:** Connect repository with build command `npm run build` and output directory `dist`.
- **GitHub Pages:** Deploy the `dist/` directory (set `base` in `vite.config.ts` if hosting under a subpath).

## Data Sources & Attribution
- **Opening Names, ECO Codes & Move Sequences:** [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0 1.0 Universal Public Domain Dedication).
- **Opening Popularity & Win/Draw/Loss Statistics:** [Lichess Opening Explorer API](https://explorer.lichess.ovh) (queried on demand with local caching and automatic offline fallback).
- **Chess Engine:** [Stockfish.js](https://github.com/nmrugg/stockfish.js) / Stockfish (GPLv3).
