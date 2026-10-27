# 08 — Day 4: magnifier and seal registry

**What to build:** On Day 4 the magnifier and seal registry unlock. The magnifier shows close-up detail of items that carry it (seals, signatures, the hollow stone's plugged seam). The seal registry lets the player compare a document's seal against the guild's genuine seal, and forged seals differ in one small detail. Day 4 content is authored, including Case 4-2 (The Grateful Borrower): the same numbers as Day 3, but nothing stipulated, so it is lawful. A forged-seal case is included.

**Blocked by:** 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] Items can declare magnifier detail; magnifying them emits a detail event and the view shows it through the code-masked lens
- [x] Seals have an identity (guild, genuine or forged); comparing a seal with its registry entry reveals a forgery
- [x] Day 4 content: Case 4-2, a forged-seal case, and an honest sealed deed; fiqh R4 marked "pending review"
- [x] Seam 1 tests: rejecting Case 4-2 issues a citation and Ostad Hamid's line; approving it is correct; the forged seal is caught by the registry compare

## Comments

- 2026-10-27 — Implemented. Magnifying a sealed document with no authored detail shows its seal close up. Abbas returns on Day 4 (4-4) with a stone stuffed so it knocks solid; only the magnifier and the scale catch it. Case 4-5 is the twist's mirror: the same gift written into the deed as a condition.
