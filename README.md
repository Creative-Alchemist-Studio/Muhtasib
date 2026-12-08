# محتسب · Muhtasib

### ▶ [Play in your browser](https://creative-alchemist-studio.github.io/Muhtasib/)

https://creative-alchemist-studio.github.io/Muhtasib/ (the game itself: [/play/](https://creative-alchemist-studio.github.io/Muhtasib/play/))

A narrative inspection game set in a Safavid-inspired bazaar. You are Yusuf, the new *muhtasib*, the market inspector. Weigh the merchants' stones, test their saffron and milk, read their contracts against the rulebook, and stamp a verdict. Every correct verdict pays a few shahi, and every night your family needs bread, oil, rent and a school fee. Honesty should cost something.

The game is in Persian and reads right to left. This build is the **P1 rules prototype**: Act I, Days 1–10, playable from the first morning to the end of the act.

![Title screen](docs/screenshots/01-title.jpg)

## A day in the bazaar

Each day runs **morning → booth → noon → booth → evening**.

| | |
|---|---|
| ![Prologue](docs/screenshots/02-prologue.jpg) **Prologue.** Who Yusuf looks after: his wife Soraya, his daughter Golnar and his mother Bibi Khanom. | ![Morning Crier](docs/screenshots/03-crier.jpg) **Morning.** The town crier announces yesterday's consequences and new decrees, which add pages to the rulebook. |
| ![The scale](docs/screenshots/04-booth-scale.jpg) **The booth.** Drag a merchant's stone and an official weight onto the scale; the beam tilts by real mass. Tap a stone to hear whether it is hollow. | ![Findings](docs/screenshots/05-booth-findings.jpg) **The purse card** (top left) shows your coins against tonight's bills. Conflicts you uncover stay listed under **Findings**, with a button to question the visitor. |
| ![A loan deed](docs/screenshots/06-document.jpg) **Documents** open at reading size; margin clauses run down the margin. | ![The rulebook](docs/screenshots/07-rulebook.jpg) **The rulebook** (*Daftar-e Ahkam*) grows by decree, with a tab explaining each verdict stamp. |
| ![Compare mode](docs/screenshots/08-compare.jpg) **Compare** two pieces of evidence (a clause and a rule, a seal and the registry, two ledger names) to reveal a discrepancy. | ![Noon](docs/screenshots/09-noon.jpg) **Noon.** The bazaar closes for a while: time to reread the rulebook. |
| ![Sunset report](docs/screenshots/10-sunset-report.jpg) **Sunset.** The supervisor's report: wages, citations, and every wrong verdict with the correct one and why. | ![Home](docs/screenshots/11-home.jpg) **Evening.** Pay or skip each bill; each line says what skipping it does to the family. |
| ![Warehouse](docs/screenshots/12-warehouse.jpg) **Day 9: warrants.** Inspect a storehouse and decide whether its owner is hoarding staple food. | ![End of Act I](docs/screenshots/14-ending.jpg) **Endings.** Dismissed, The Empty Table, or the End of Act I. |

A **Guide** (راهنما), on the title screen and in the top-right corner of every scene, explains the goal, the scale, the stamps and each tool, showing only the pages for tools already on the desk.

New tools arrive day by day: the water bowl and drop slate (Day 2), pan swap, compare and the qadi (Day 3), the magnifier and seal registry (Day 4), Reject with advice (Day 5), the debtors' ledger (Day 7), bribes and tainted coins (Day 8), warehouse warrants and Order to sell (Day 9), and Mirza Hasan's notebook (Day 10).

## Run it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173 for the presentation page, or http://localhost:5173/play/ for the game itself. The game saves at the start of each day; **Continue** resumes from there.

For playtesting, open http://localhost:5173/play/?debug to show a day-select on the title screen that starts any day from a preset state (fresh, comfortable, struggling, corrupt).

```bash
npm test           # core and content tests (Vitest)
npm run typecheck  # TypeScript
npm run build      # production build into dist/
```

## The website

Every push to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which tests, builds with `--base /Muhtasib/`, and deploys `dist/` to GitHub Pages. The presentation page is `index.html` with its styles, script and images in `site/`; the game page is `play/index.html`. To check the Pages build locally:

```bash
npx vite build --base /Muhtasib/
npx vite preview --base /Muhtasib/   # http://localhost:4173/Muhtasib/
```

## How it is built

- **`src/core/`**: the Campaign core. Pure, deterministic TypeScript with no Phaser and no DOM: phases, daylight, the scale's physics (true vs. claimed mass, arm lengths), evidence and discrepancies, verdicts and their consequences, the home economy, bribes and endings. Every number lives in `tuning.ts`.
- **`content/`**: the game as data. One JSON file per case (`cases/`), one per day (`days/`), and the rulebook pages (`rules.json`). The loader refuses content that uses a tool, rule or verdict before the day it unlocks, leaves a wrong verdict without a consequence, or names art missing from the manifest.
- **`src/scenes/`**: thin Phaser scenes that send the player's actions to the core and draw what it reports.
- **`src/strings/fa.ts`**: every Persian string the interface sets itself.
- **`assets/`**: the 2D art. Any missing PNG is drawn as a labelled placeholder, so the game always runs.

## Status

This is a prototype for answering design questions: do the twists land, can players learn the rules unaided, does the Crier make the "why" clear. Every case's ruling is marked **pending review** until a qualified fiqh consultant signs it off.
