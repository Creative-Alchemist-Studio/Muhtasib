# 02 — A full Day 1 at the booth

**What to build:** A complete booth day. Visitors arrive one at a time from the day's queue; the light beam crossing the floor shows the time; each action spends daylight; at sunset anyone still waiting goes home and earns no wage. At day's end the supervisor's citations for wrong verdicts are shown, and three citations in one day dock the wage. Day 1 content is authored: the friendly old grocer who walks the player through the scale in conversation, plus 4–6 weight cases (about a third honest).

**Blocked by:** 01 — Tracer bullet: the hollow stone

**Status:** ready-for-agent

- [ ] A day file defines the visitor order, unlocks and Crier lines for the day; visitors are served in order
- [ ] Every action has a daylight cost; the code-drawn light beam moves with the time of day
- [ ] When daylight runs out, the remaining queue goes home unpaid and the day ends
- [ ] Wrong verdicts can produce a day-end citation; three in one day dock the wage (thresholds in the tuning table)
- [ ] The Day 1 tutorial visitor teaches the scale through dialogue only — no pop-ups or text walls
- [ ] Day 1 has 5–7 cases, roughly a third honest, all with fiqh tag R1 marked "pending review"
- [ ] Seam 1 tests: sunset sends the queue home unpaid; three citations dock the wage; a full scripted Day 1 playthrough gives the expected purse
