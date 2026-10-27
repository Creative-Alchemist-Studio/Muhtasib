# 15 — Day 10: review day and the notebook

**What to build:** Day 10 is a review day mixing cases from every Act I rule. During the day the player finds the booth drawer's hidden compartment and Mirza Hasan's notebook. Opening it shows its first pages of notes, and Act I ends with an "End of Act I" screen. The full Act I campaign (Days 1–10) is now playable from start to finish.

**Blocked by:** 07 — Merchant scale and pan swap; 08 — Day 4: magnifier and seal registry; 09 — Day 5: exchange riba and Reject with advice; 10 — Day 6: gambling vs permitted contests; 11 — Day 7: debtors' ledger and Kazem's evening request; 12 — Day 8: bribes and tainted coins; 13 — Day 9: hoarding and warehouses

**Status:** done

- [x] Day 10 content: 6–8 mixed cases covering R1–R9 and R14, about a third honest
- [x] The hidden compartment and the notebook (closed and open) appear on Day 10; reading it sets the story flag for Act II
- [x] An "End of Act I" screen follows Day 10's evening
- [x] Seam 1 test: a scripted all-correct playthrough of Days 1–10 reaches the End of Act I with no citations
- [x] Seam 2 test: every Act I case and day file passes validation

## Comments

- 2026-10-27 — Implemented. Day 10 has eight cases covering R1–R9 and R14 (two honest; 10-6 is an unequal wheat-for-barley exchange so R6, Reject with advice, is reviewed too). The drawer's hidden compartment can be opened at the booth or the noon break; reading the notebook sets `act2Hook`. Day 7 is the leanest on honest visitors (one in four); the per-day check allows 20–60%.
- 2026-10-27 — Review clean-up: every stamp a player could wrongly use on a case now has an explicit consequence, and the loader refuses a case that leaves one out (`{}` records a deliberate "no effect beyond no wage", e.g. rejecting a cheat without fining him). Story flags must be both set by a verdict and read by a day (a visitor slot or a conditional Crier line); the Day 8 and Day 9 Crier now repeat what Ostad Hamid and Haj Samad say depending on earlier rulings. Rule guards the scenes had repeated now live in `src/core/affordances.ts`, which the core's refusals use too; Reject with advice is refused at a storehouse.
