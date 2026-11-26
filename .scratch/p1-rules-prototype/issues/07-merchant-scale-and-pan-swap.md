# 07 — Merchant scale and pan swap (Day 3)

**What to build:** Some merchants bring their own hand balance. A rigged one has unequal arms, so goods appear to balance against the weights. On Day 3 the player gains the pan-swap action: moving the goods to the other pan exposes the unequal arms because the balance now tips the other way. A Day 3 rigged-scale case is authored.

**Blocked by:** 02 — A full Day 1 at the booth

**Status:** done

- [x] A case can present a merchant scale with its own arm ratio; tilt is computed from the same physical model as the official scale
- [x] Pan swap is available from Day 3 and moves everything on one pan to the other
- [x] The rigged scale reads balanced before the swap and clearly unbalanced after
- [x] Day 3 content: one rigged-scale case and one honest merchant-scale case; fiqh R1
- [x] Seam 1 test: the rigged case balances before the swap, tips after the swap, and Fine & confiscate is correct

## Comments

- 2026-10-27 — Implemented. A merchant's scale arrives loaded (`startsOn` on the items), so it reads balanced the moment it lands. The rigged-scale case is 3-2; 3-3 is the honest one; 7-3 is a second rigged scale with the long arm on the other side.
- 2026-11-26 — Playtest fixes: the booth had no control for the pan swap (only the core action existed); a "⇄ swap pans" button now sits above the scale from Day 3. The official weights' resting places were moved right of the right pan, where one of them had looked as if it were loaded on the scale.
- 2026-11-26 — Decision (user): a merchant's scale arrives empty, with his goods and stone on the desk like every other case; his line says which pan he uses (3-2, 3-3, 7-3). Loaded his way, the rigged scale reads balanced until the swap. The `startsOn` field is removed.
