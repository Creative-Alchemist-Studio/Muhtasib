# 13 — Day 9: hoarding and warehouses

**What to build:** On Day 9 the warehouse warrant and the Order to sell verdict unlock. Using a warrant takes the player to a Warehouse scene: an inspection with a direct verdict choice, since the full warehouse puzzle is not designed yet. Case 9-2 is authored: the silk storehouse needs no action, and the grain storehouse, full while bakery queues grow, needs Order to sell. Ignoring the grain hoarder raises the Bread Price Index for three days; the Crier reports a fight at a bakery and Yusuf's own bread costs more at home.

**Blocked by:** 04 — Evening home ledger, saving and endings; 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] The warrant is available from Day 9 and opens a Warehouse scene for the case's storehouse
- [x] Order to sell is available from Day 9 with its stamp and impression
- [x] Verdict consequences can change the Bread Price Index for a number of days
- [x] Day 9 content: Case 9-2 (both warrants); fiqh R9 marked "pending review"
- [x] Seam 1 tests: silk → no action is correct; grain → Order to sell is correct; ignoring the grain raises the Bread Price Index by 2 for three days, the bread expense rises, and the bakery-fight Crier line is scheduled

## Comments

- 2026-10-27 — Implemented. In the warehouse, Approve is labelled "no action". A warehouse case refuses a verdict until the warrant has been executed. Rejecting the grain complaint counts as ignoring the hoarder, the same as Approve. The bread-price change is applied as scheduled hidden-state effects (+2 from the next day, −2 three days later). Case 10-8 repeats the grain warrant with a palace bribe.
