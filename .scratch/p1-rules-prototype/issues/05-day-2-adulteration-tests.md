# 05 — Day 2: adulteration tests

**What to build:** The water bowl and drop slate unlock on Day 2. Dropping saffron into the bowl shows genuine threads releasing slow golden wisps and dyed fakes bleeding an instant red cloud; a drop of milk on the slate holds its shape if pure or runs if watered. The difference shows in speed and shape, not only colour. Day 2 content is authored, including Case 2-1 (Mash Ghanbar's golden threads), watered milk, ghee, and the twist: honest saffron from another region that looks wrong but passes the test.

**Blocked by:** 02 — A full Day 1 at the booth

**Status:** done

- [x] Goods carry test profiles (bleed speed, drop behaviour) in case data; the core emits the matching events
- [x] The view animates the bleed and drop in code toward the generated end frames (AssetsTODO fx assets)
- [x] Genuine and fake results differ in speed and shape as well as colour
- [x] The tools are unavailable before Day 2; the loader rejects a Day 1 case that uses them
- [x] Day 2 content: Case 2-1, a milk case, a ghee case, the foreign-saffron twist; fiqh R2 marked "pending review"
- [x] Seam 1 tests: Case 2-1 dyed saffron gives the fast-bleed event and Fine & confiscate is correct; foreign saffron gives slow bleed and Approve is correct

## Comments

- 2026-10-27 — Implemented. Day 2 has six cases (Case 2-1, Robab's milk, honest ghee, the foreign-saffron twist, a genuine-looking dyed saffron, and a hollow-stone reprise). The bleed is drawn as slow curling wisps vs. an instant filled cloud, the drop as a round bead vs. a spreading smear, each with a caption, then the generated end frame fades in.
- 2026-10-27 — Mash Ghanbar now returns on Day 5 changed by how Day 2 went: caught, he tries safflower (5-1); let off, he brings twice the same dyed saffron (5-1b).
