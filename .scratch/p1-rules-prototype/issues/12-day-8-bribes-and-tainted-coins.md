# 12 — Day 8: bribes and tainted coins

**What to build:** From Day 8 a visitor may leave a pouch among their papers. The player drags it back across the desk to return it, or into the drawer to pocket it. Pocketed coins are tainted: darker and visibly marked. They spend like normal coins but are tracked separately in the purse and in the evening ledger, and can be returned until a story deadline. Pocketing a bribe and then ruling against the giver drops Standing sharply. The first pouch comes from someone the player would have approved anyway.

**Blocked by:** 04 — Evening home ledger, saving and endings; 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] A case can attach a bribe pouch with an amount and a giver
- [x] Returning or pocketing is physical: drag back, or drag into the drawer
- [x] Tainted coins are counted separately from clean coins in the core and shown distinctly (by marking as well as colour) in the purse and ledger
- [x] Tainted coins can pay expenses; Integrity falls when they are pocketed or spent
- [x] Pocketed bribes can be returned until the story deadline set in the day data
- [x] Ruling against a giver whose bribe was pocketed drops Standing
- [x] Day 8 content: the first pouch from an honest visitor, plus one bribe from a cheat; fiqh R14 marked "pending review"
- [x] Seam 1 tests: pocketing adds tainted coins and lowers Integrity; returning leaves the purse unchanged; pocketing then rejecting drops Standing

## Comments

- 2026-10-27 — Implemented. The return deadline is set per bribe in the case data (`bribe.returnBy`) rather than in the day file. A pouch still on the desk when the verdict is stamped goes back with the visitor. Tainted coins pay expenses after clean ones are spent, costing Integrity; unpaying refunds it.
