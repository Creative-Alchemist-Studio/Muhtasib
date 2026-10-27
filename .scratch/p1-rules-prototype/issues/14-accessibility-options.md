# 14 — Accessibility options

**What to build:** A settings panel where the player can turn time pressure off or on at any moment (phases still run, but actions stop spending daylight) and adjust the text size of documents, dialogue, the rulebook and the ledger. Every sound that carries a tell, such as the solid/hollow knock, has a subtitle.

**Blocked by:** 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] The time-pressure toggle works at any moment during a day and persists in saves
- [x] With time pressure off, actions spend no daylight; phases still advance by player choice
- [x] Text size scales all gameplay text without breaking document layout
- [x] Every tell-carrying sound event has a subtitle string
- [x] Seam 1 test: with time pressure off, a full day's actions spend no daylight and no visitor is sent home at sunset

## Comments

- 2026-10-27 — Implemented. Time pressure lives in the core state, so it persists in saves; text size is a per-browser setting (localStorage) and restarts the current scene so every text is rebuilt at the new size. Knock, bleed and drop all show captions.
