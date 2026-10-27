# 04 — Evening home ledger, saving and endings

**What to build:** After the booth, the evening Home scene shows the household ledger: income (wages plus anything else in the purse) against rent, bread, lamp oil, medicine and the maktab fee. The player pays or skips each expense. Each family member's hunger, cold and health is shown with status icons that differ in shape as well as colour. Bibi Khanom falls ill during Act I, adding medicine; skipping the school fee has a story cost for Golnar. Neglect can reach The Empty Table ending; accumulated citations can reach the Dismissed ending. The game saves a snapshot at the start of each day and can resume from it, and a debug day-select jumps to any day with a chosen state.

**Blocked by:** 02 — A full Day 1 at the booth

**Status:** done

- [x] All economy numbers (wage, rent, bread, oil, medicine, fee, citation thresholds) come from one tuning table
- [x] Bread cost is derived from the Bread Price Index
- [x] The player can pay or skip each expense; family hunger/cold/health change accordingly
- [x] Bibi Khanom's illness starts on a fixed Act I day and adds the medicine expense while it lasts
- [x] The Empty Table and Dismissed endings trigger from state and show an Ending scene
- [x] The core can serialise and restore its full state; a snapshot is saved to browser storage at the start of each day and offered on reload
- [x] The debug day-select starts any day 1–10 from a chosen preset state
- [x] Seam 1 tests: a save/restore round trip gives identical state; repeated unpaid needs lead to The Empty Table; accumulated citations lead to Dismissed

## Comments

- 2026-10-27 — Implemented. Unpaid rent is carried over to the next evening rather than evicting. Hunger and cold rise by one per skipped bread/oil and fall by one when paid; Bibi Khanom is ill on Days 5–9 (tuning), and a need of 4 loses a family member (The Empty Table). Skipping the school fee twice takes Golnar out of the maktab. Dismissal is checked at each day's end (7 citations). Debug presets: fresh, comfortable, struggling, corrupt.
