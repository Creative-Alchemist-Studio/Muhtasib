# 01 — Tracer bullet: the hollow stone (Case 1-3)

**What to build:** One case playable in the browser, end to end. Abbas the grocer appears in the booth window with his claim; his stone weight and the official 1-man weight lie on the desk. The player drags them onto the two pans, the beam tilts toward the heavier official weight, tapping the stone gives a hollow knock (with a subtitle), and the player stamps Approve, Reject or Fine & confiscate. The wage (or no wage) is shown. This ticket also lays the foundations every later ticket builds on: the project setup (Phaser 3, TypeScript, Vite, Vitest; 1920×1080 `Scale.FIT`), the first slice of the pure, deterministic Campaign core (true vs. nominal masses, arm-length ratio, tilt computed from the data), the case data format with load-time validation, and the asset manifest that shows a labelled placeholder for any missing texture key.

**Blocked by:** None — can start immediately.

**Status:** done

- [x] The game runs in the browser at 1920×1080 FIT, letterboxed; drag and drop works with mouse and touch (pointer events)
- [x] The booth layout follows AssetsTODO §2: window zone with the visitor bottom-anchored at the counter line, desk below
- [x] The Campaign core has no Phaser/DOM dependency; it exposes start / send action / read state / read events
- [x] The scale tilt is computed from item masses and the scale's arm ratio, not scripted per case
- [x] The tap action emits a solid/hollow knock event; the view plays a placeholder sound and shows a subtitle
- [x] Case 1-3 is authored as a data file in the GDD Appendix A format (visitor, presents, claim, tell, acceptable verdicts, consequences per verdict, fiqh tag R1 + review status)
- [x] Approve, Reject and Fine & confiscate are available; the correct verdict earns the wage from the tuning table
- [x] A missing PNG renders as a placeholder box of the listed size, labelled with its texture key; dropping the PNG in at its AssetsTODO path makes it appear with no code change
- [x] Seam 1 test: playing Case 1-3 through the core gives a tilt toward the official pan, a hollow knock, and the right wage/consequence for each verdict
- [x] Seam 2 test: every case file passes the schema and every texture key it uses exists in the manifest
- [x] Determinism test: replaying the same action log from the same start gives identical state

## Comments

- 2026-10-27 — Implemented. Per the user, all player-facing text is Persian (see the spec's Comments). Case 1-3's claim, labels and Crier line are written in Persian; the GDD's English lines remain the design source. Abbas's rice was measured with his hollow stone, so it is short too (true mass 0.94), which falls out of the scale physics without any case-specific scripting. `src/assets/manifest.ts` is hand-maintained: add an entry, with its AssetsTODO size, before the art exists.
