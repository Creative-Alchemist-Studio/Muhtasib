# 10 — Day 6: gambling vs permitted contests

**What to build:** Day 6 content: lottery tickets, bets on pigeons, and a horse-race prize. The twist is that a prize for the winning rider is permitted, while spectators' side-bets on the same race are not. The rulebook gains the gambling page. Props flagged `REVIEW-FIQH` (lottery ticket, pigeons, race prize) are used as placeholders until the consultant decides.

**Blocked by:** 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] Day 6 content: a lottery case, a pigeon-bet case, the race-prize case and the side-bet case; fiqh R7 marked "pending review"
- [x] No dice, cards or betting mechanics appear in play; the player only judges
- [x] Seam 1 tests: the rider's prize is correctly approved and the spectators' side-bet correctly rejected

## Comments

- 2026-10-27 — Implemented. Day 6 adds a returning visitor: Robab brings pure milk if her watered milk was caught on Day 2 (6-5) and watered milk again if not (6-6), using conditional visitor slots (`ifFlag` / `unlessFlag`).
