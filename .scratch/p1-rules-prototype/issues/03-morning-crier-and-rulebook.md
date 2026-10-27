# 03 — Morning Crier and the rulebook

**What to build:** Each day now opens with the Jarchi in the Crier scene. He reads out consequences scheduled by earlier verdicts (e.g. Day 2: "Abbas the grocer is doing a fine trade…" if Case 1-3 was approved), new decrees, and story hooks. Decrees add pages to the rulebook (*Daftar-e Ahkam*), which the player can open on the desk, browse by topic tab and read at any time, including during the noon break.

**Blocked by:** 02 — A full Day 1 at the booth

**Status:** done

- [x] The day phases run in order: morning (Crier), booth, noon break, booth, then hand-off to the evening
- [x] A verdict's consequences can schedule a Crier line for a specific later day; it is announced that morning
- [x] Decrees in the day file unlock rulebook pages; the rulebook shows only unlocked pages, grouped into topic tabs
- [x] The noon break pauses the bazaar (shutters drawn) and lets the player reread the rulebook with no time cost
- [x] Crier and rulebook text come from string tables; gameplay text uses the readable body face, headers the decorative face
- [x] Seam 1 test: approving Case 1-3 schedules the Abbas line for Day 2 and changes Bazaar Trust by −1; rejecting it does not

## Comments

- 2026-10-27 — Implemented. Crier lines come from case consequences (scheduled for a day), the day file's `crier` news and its `decrees`; each decree's announcement text and rulebook text live in `content/rules.json`. The rulebook shows every page decreed on or before today. The Crier scene saves the start-of-day snapshot.
