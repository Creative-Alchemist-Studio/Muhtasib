# 02 — A full Day 1 at the booth

**What to build:** A complete booth day. Visitors arrive one at a time from the day's queue; the light beam crossing the floor shows the time; each action spends daylight; at sunset anyone still waiting goes home and earns no wage. At day's end the supervisor's citations for wrong verdicts are shown, and three citations in one day dock the wage. Day 1 content is authored: the friendly old grocer who walks the player through the scale in conversation, plus 4–6 weight cases (about a third honest).

**Blocked by:** 01 — Tracer bullet: the hollow stone

**Status:** done

- [x] A day file defines the visitor order, unlocks and Crier lines for the day; visitors are served in order
- [x] Every action has a daylight cost; the code-drawn light beam moves with the time of day
- [x] When daylight runs out, the remaining queue goes home unpaid and the day ends
- [x] Wrong verdicts can produce a day-end citation; three in one day dock the wage (thresholds in the tuning table)
- [x] The Day 1 tutorial visitor teaches the scale through dialogue only — no pop-ups or text walls
- [x] Day 1 has 5–7 cases, roughly a third honest, all with fiqh tag R1 marked "pending review"
- [x] Seam 1 tests: sunset sends the queue home unpaid; three citations dock the wage; a full scripted Day 1 playthrough gives the expected purse

## Comments

- 2026-10-27 — Implemented. Daylight is 120 units; each action's cost is in `TUNING.actionCost` (the qadi and advice add `verdictCost`). Sunset sends the visitor at the window home too, not only the queue. The noon break comes after half the day's visitors or half the daylight, whichever is first, so it still happens with time pressure off. Day 1 has seven cases, three honest; the grocer Mash Rahim (1-1) teaches the scale through `reactions` (lines tied to the nth use of an action).
- 2026-11-26 — Decision (user): mistakes are explained at day's end. The sunset report (the supervisor's) lists every wrong verdict of the day, cited or not: the case, what was stamped, the correct verdict(s), and why (the case's `explanation`, or its `tell`). The loader requires every case to have one or the other. Crier consequences still arrive on later days.
