# 11 — Day 7: debtors' ledger and Kazem's evening request

**What to build:** On Day 7 the debtors' ledger unlocks: the player can cross-reference names across contracts to expose linked transactions. Case 7-2 is authored: Haj Samad sells Kazem cloth for 60 on credit, and his servant buys it back for 50 cash the same day; the margin's buyback clause makes it riba. That evening Kazem comes to Yusuf's door asking for an interest-free loan (qard al-hasan), which the player can grant or refuse.

**Blocked by:** 04 — Evening home ledger, saving and endings; 06 — Documents, compare and questioning; Day 3 loan cases

**Status:** done

- [x] The debtors' ledger lists names from today's and earlier contracts; linking two entries reveals an authored connection
- [x] A case can contain multiple documents and require a verdict on the linked pair
- [x] The evening phase can present a qard al-hasan request; lending moves coins out of the purse and records the loan and the ally
- [x] Day 7 content: Case 7-2 and at least one honest credit sale; fiqh R8 marked "pending review"
- [x] Seam 1 tests: Case 7-2 with the clause → Reject both is correct; a variant without the clause → Refer to qadi is correct; lending to Kazem reduces the purse and records the loan

## Comments

- 2026-10-27 — Implemented. The GDD puts the clause-less variant of Case 7-2 on Day 15; P1 has no Day 15, so it appears on Day 10 as Case 10-3 (Haj Samad and Naser), where Refer to qadi is correct. Ledger names are evidence ids (`ledger:<party>`) for compare mode, and the ledger lists every name seen since Day 1.
- 2026-10-27 — If the Day 7 buyback is approved, Kazem comes back on Day 10 (10-4b) with a new loan from Haj Samad whose clause makes his kiln work for free; otherwise Day 10 has Mirza Jafar's key loan (10-4).
