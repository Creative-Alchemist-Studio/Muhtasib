# 06 — Documents, compare and questioning; Day 3 loan cases

**What to build:** Visitors can now present documents. The player picks one up to read it at full size, including small margin clauses. Compare mode lets the player select two pieces of evidence — e.g. a margin clause and a rulebook line — and an authored conflicting pair reveals a discrepancy, which opens a short questioning exchange (confess, bluff, explain, or reveal more). Unauthored pairs report "no conflict". Referral to the qadi unlocks on Day 3: always acceptable, but it costs a large slice of daylight. Day 3 loan cases are authored: the 40-repay-50 loan and Case 3-4 (The Kind Landlord), whose excess is a cheap shop lease rather than money.

**Blocked by:** 03 — Morning Crier and the rulebook

**Status:** done

- [x] Documents render as blank AssetsTODO parchment with all text set by Phaser from case data; margin clauses are readable at full size
- [x] Compare mode accepts any two evidence items (documents, clauses, rulebook lines, goods); only authored pairs reveal a discrepancy
- [x] A revealed discrepancy opens the authored exchange; questioning is optional
- [x] Refer to qadi is available from Day 3, is always counted as acceptable, and spends a fixed large daylight cost
- [x] Day 3 content: the 40→50 loan, Case 3-4, and at least one honest loan; fiqh R3 marked "pending review"
- [x] Seam 1 tests: comparing Case 3-4's margin clause with the "any stipulated benefit" rule reveals the discrepancy; Reject is correct; Approve schedules the Day 6 Crier line about Naser's shop; a qadi referral is accepted and spends the daylight

## Comments

- 2026-10-27 — Implemented. Documents use a per-parchment layout table measured from the art (`DOC_LAYOUTS` in `src/view/overlays.ts`). The parchments' margins are narrow, so margin clauses run turned along the margin like hashiye; tapping one shows it large beside the document, and the compare tray repeats the full text of every pick. Seals on a document can be compared with the registry without authoring: a forged seal reveals itself.
- 2026-11-26 — Playtest feedback: compare mode was unclear. It now unlocks on Day 3 with the first documents (a `compare` tool; the loader rejects a discrepancy before then), the Day 3/4/7 Crier introduce comparing deeds, seals and ledger names in the world, the tray explains the goal and the two steps, everything pickable is outlined or highlighted, and revealed conflicts stay listed in a findings panel with their Ask buttons. Desk items are now labelled: official weights with their value, a visitor's things with their name and claimed weight (true weight stays for the scale to show).
