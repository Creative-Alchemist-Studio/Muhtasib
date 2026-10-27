# Spec: P1 Rules Prototype (Days 1–10 in Phaser)

Status: ready-for-agent

Sources: `GDD.md` v0.1 (§4–§6, §8, §11, §15, Appendix A), `AssetsTODO.md` (`P1`-tagged assets), `CONTEXT.md` (glossary).

## Problem Statement

Muhtasib exists only as a design document. Before investing in final art, audio and the full 30-day campaign, the team needs to answer the P1 questions from GDD §15: *Do the twists land? Can players learn the rules unaided? Does the Crier make the "why" clear?* — plus the P0 question that underpins everything: *is the scale fun on its own?* There is no playable build to put in front of a playtester, and nothing to drop generated art into as it arrives from the generator.

## Solution

A browser-playable Phaser build of Act I (Days 1–10). Each day runs the full loop — morning Crier, booth with visitors one case at a time, evening home ledger — with the tools, rules and verdicts unlocking on the days the GDD specifies. All game rules live in a pure, deterministic Campaign core that Phaser only renders and feeds input to, so cases can be authored as data and verified by tests. Art comes from `P1` assets in AssetsTODO.md; any asset not yet generated shows a labelled placeholder so the game is playable from day one of development and gets prettier as the generator delivers.

## User Stories

### Playing a day
1. As a player, I want each day to open with the Crier announcing yesterday's consequences, so that I learn why rules exist by seeing what happened when they were broken.
2. As a player, I want the Crier to announce new decrees that add pages to my rulebook, so that I know which rules apply today.
3. As a player, I want visitors to arrive at the booth window one at a time, so that I can focus on one case at a time.
4. As a player, I want each visitor to present goods, weights and/or documents onto my desk, so that I have something tangible to inspect.
5. As a player, I want each visitor to state a claim in a short line of dialogue, so that I know what they want me to believe.
6. As a player, I want a beam of light crossing the floor to show the time of day, so that I feel time pass without a HUD clock.
7. As a player, I want a noon break at midday where the bazaar pauses, so that I can reread the rulebook without time pressure.
8. As a player, I want the day to end at sunset and any visitors still waiting to go home unpaid, so that time pressure has a real cost.
9. As a player, I want an evening home ledger after each day, so that I see how my choices at the booth affect my family.
10. As a player, I want to advance to the next morning from the ledger, so that the loop continues.

### Scale and weights
11. As a player, I want to drag the merchant's weight onto one pan and the sealed official weight onto the other, so that I can compare them.
12. As a player, I want the beam to tilt and the pans to sway according to the real difference in mass, so that a light weight visibly rises.
13. As a player, I want to tap a stone weight and hear whether it knocks solid or hollow, so that I can catch a hollow stone that looks identical.
14. As a player, I want a subtitle for every tell-carrying sound, so that I can play with sound off or with hearing loss.
15. As a player, I want to place goods on a pan against official weights, so that I can check a claimed quantity.
16. As a player (Day 3+), I want to swap the goods to the other pan of a merchant's scale, so that I can catch scales with unequal arms.

### Adulteration tests
17. As a player (Day 2+), I want to drop saffron threads into the water bowl and watch how they bleed, so that I can tell genuine saffron (slow golden wisps) from dyed fakes (instant red cloud).
18. As a player, I want the saffron tell to differ in speed and shape, not only colour, so that colour-blind players can read it.
19. As a player (Day 2+), I want to put a drop of milk on the slate and see whether it holds its shape or runs, so that I can catch watered milk.
20. As a player, I want honest saffron from another region to look wrong but pass the test, so that I learn not to trust appearances.

### Documents and evidence
21. As a player, I want to pick up a document and see it at reading size, so that I can read every clause including small margin notes.
22. As a player, I want all document text to be clear and readable (decorative script on headers only), so that reading is never the obstacle.
23. As a player, I want to open the rulebook, browse tabs by topic, and read today's rules, so that I can check a case against the law.
24. As a player, I want to select two pieces of evidence (e.g. a margin clause and a rulebook line) and compare them, so that I can reveal a discrepancy.
25. As a player, I want a revealed discrepancy to open a short questioning exchange with the visitor, so that they confess, bluff, explain, or reveal more.
26. As a player, I want questioning to be optional, so that I can rule on gut and accept the risk.
27. As a player (Day 4+), I want a magnifier that shows close-up detail of seals, signatures and weights, so that I can spot forgeries and hidden plugs.
28. As a player (Day 4+), I want a seal registry to compare a document's seal against the guild's genuine seal, so that I can catch forged seals.
29. As a player (Day 7+), I want a debtors' ledger that cross-references names across contracts, so that I can expose linked transactions like Haj Samad's two cloth sales.

### Verdicts
30. As a player, I want to stamp a verdict with a satisfying thump and ink impression, so that ruling feels decisive.
31. As a player (Day 1), I want Approve, Reject, and Fine & confiscate verdicts, so that I can handle the first cases.
32. As a player (Day 3+), I want to refer a case to the qadi, which is never wrong but costs a large slice of daylight, so that genuinely disputed cases have an honest answer.
33. As a player (Day 5+), I want Reject with advice, which shows the visitor the lawful alternative, so that I can be merciful as well as correct.
34. As a player (Day 9+), I want Order to sell for hoarding cases, so that I can act against a grain hoarder.
35. As a player, I want each verdict impression to use a distinct emblem plus a text label, so that verdicts never depend on colour alone.
36. As a player, I want roughly a third of visitors to be honest, so that not punishing the innocent is as much of the skill as catching cheats.

### Wages, citations, consequences
37. As a player, I want to earn a wage for each correct verdict, so that accuracy pays.
38. As a player, I want some wrong verdicts flagged as citations by the supervisor at day's end, so that I get feedback on mistakes.
39. As a player, I want other wrong verdicts to surface only days later through the Crier, so that consequences feel real rather than gamey.
40. As a player, I want three citations in one day to dock my wage, so that carelessness costs money.
41. As a player, I want accumulated citations to get me dismissed (the Dismissed ending), so that the post feels at risk.
42. As a player, I want visitors I wronged or helped to come back changed in later days, so that the bazaar feels like it remembers.

### Bribes (Day 8+)
43. As a player, I want a visitor to sometimes leave a pouch among their papers, so that temptation is real.
44. As a player, I want to drag the pouch back across the desk to return it, or into the drawer to pocket it, so that the choice is physical.
45. As a player, I want pocketed coins to be tainted — darker and visibly marked — so that I always know which money is dirty.
46. As a player, I want tainted coins to spend like normal coins, so that the temptation is genuinely useful.
47. As a player, I want to be able to return a pocketed bribe until a story deadline, so that I can change my mind.
48. As a player, I want ruling against a briber after pocketing their money to anger the palace, so that double-crossing is dangerous.
49. As a player, I want the first pouch to come from someone I would have approved anyway, so that the dilemma is subtle.

### Hoarding and warehouses (Day 9+)
50. As a player, I want a warehouse warrant that takes me to a merchant's storehouse, so that I can investigate hoarding.
51. As a player, I want a silk warehouse to require no action and a grain warehouse to require Order to sell, so that I learn hoarding concerns staple foods in time of need.
52. As a player, I want ignoring a grain hoarder to raise the Bread Price Index and my own bread cost a few days later, so that one warehouse becomes everyone's bread price, including mine.

### Home economy
53. As a player, I want the evening ledger to show income (wages, anything else in the purse) and expenses (rent, bread, lamp oil, medicine, school fee), so that I see whether honesty is affordable.
54. As a player, I want to choose which expenses to pay when I can't cover them all, so that I make the family's hard choices.
55. As a player, I want each family member's hunger, cold and health shown with icons that differ in shape as well as colour, so that I understand their state at a glance.
56. As a player, I want Bibi Khanom to fall ill during Act I, adding a medicine cost, so that I feel the first real financial pressure.
57. As a player, I want skipping the school fee to have a story cost for Golnar, so that every saving has a price.
58. As a player (Day 7), I want Kazem to come to my door in the evening asking for an interest-free loan, so that I can lend or refuse.
59. As a player, I want a family member lost to poverty to end the game (The Empty Table), so that neglect has the weight the GDD intends.

### Story beats
60. As a player, I want Mash Ghanbar to try a more absurd trick on each visit, so that I have a recurring comic character to look forward to.
61. As a player, I want Haj Samad's contracts to grow cleverer each visit, so that the antagonist escalates with my skill.
62. As a player, I want the twists from GDD §6 to land on their days (e.g. Day 4's gift has the same numbers as Day 3's riba but is lawful), so that I learn the rule is about the condition, not the number.
63. As a player (Day 10), I want to find Mirza Hasan's notebook in the booth's hidden drawer, so that Act I ends on a hook.

### Accessibility and comfort
64. As a player, I want to turn off time pressure at any time, so that I can play at my own pace.
65. As a player, I want to adjust text size, so that documents are comfortable to read.
66. As a player, I want every interaction to work with mouse and touch alike (drag and drop), so that tablet play works.
67. As a player, I want my progress saved at the start of each day, so that I can close the browser and resume.

### Development and playtesting
68. As a designer, I want to author each case as a data file in the GDD Appendix A format (visitors, presents, claim, tell, correct verdict(s), consequences per verdict, fiqh tag and review status), so that writing cases needs no code.
69. As a designer, I want the build to refuse to load a case that references a tool, rule or verdict not yet unlocked on its day, so that content mistakes are caught early.
70. As a designer, I want every case to carry a fiqh tag (R1–R14) and a review status, so that nothing ships without consultant sign-off.
71. As a designer, I want to tune all economy numbers (wage, rent, bread, citation thresholds) in one place, so that balancing doesn't touch logic.
72. As a playtester, I want a debug day-select that jumps to any day with a chosen state, so that I can test Day 9 without replaying Days 1–8.
73. As a developer, I want missing art to render as a labelled placeholder showing its texture key, so that the game runs before every asset exists.
74. As an artist using the generator, I want a dropped-in PNG at the AssetsTODO path to appear in game without code changes, so that art integration is instant.
75. As a developer, I want the game to be deterministic — no randomness anywhere in case outcomes — so that pillar 5 holds and tests are reliable.

## Implementation Decisions

### Stack
- Phaser 3, TypeScript, Vite. Vitest for tests.
- Design resolution 1920×1080 landscape, `Scale.FIT`, letterboxed. Pointer events only, so mouse and touch behave the same.
- Layout follows AssetsTODO §2: booth window zone at the top (~0–470 px) with visitors bottom-anchored at the counter line, desk below.

### Module: Campaign core (the deep module, the main test seam)
- Pure TypeScript with no Phaser import and no DOM. Deterministic: same starting state plus the same actions always gives the same result.
- A small interface: start or resume a campaign from a snapshot, begin a day, send player actions, read the current state, and read the events produced by the last action.
- **Actions** (player intent, not UI gestures), for example: place an item on a pan, remove it, swap pans, tap a weight, put goods in the water bowl, put a drop on the slate, magnify an item, compare two evidence items, ask about a discrepancy, stamp a verdict, return or pocket a bribe, refer to the qadi, pay or skip an expense, lend or refuse a qard al-hasan request, advance the phase.
- **Events** (what the view should show or play), for example: scale tilted by a given angle, knock sound solid/hollow, bleed profile slow/fast, drop holding/running, discrepancy revealed, dialogue line, verdict stamped, wage earned, citation issued, time advanced, case ended, day ended, ending reached.
- **State** includes the current day and phase (morning, booth, noon, booth, evening), the time of day, the visitor queue, desk contents, the unlocked rulebook pages, tools and verdicts, the purse (clean and tainted coins tracked separately), citations, the hidden variables from GDD §8.1 (Accuracy, Mercy, Integrity, Standing, Bazaar Trust, Bread Price Index, Community Fund, Evidence, Family), story flags, and the scheduled Crier lines.
- **Physical model:** every weight and good has a true mass and a nominal (claimed) mass, and every scale has an arm-length ratio. The scale tilt is computed from these, so hollow stones, filed weights and unequal arms all emerge from the data rather than being scripted per case. Goods carry test profiles (bleed speed, drop behaviour) and, where relevant, magnifier details and seal identity (genuine or forged).
- **Case resolution:** a case lists one or more acceptable verdicts. Refer to qadi is always acceptable but costs a fixed slice of daylight. Each possible verdict maps to consequences: wage, citation (at day end, or delayed), hidden-state changes, Crier lines scheduled for a future day, story flags, and returning visitors.
- **Compare and questioning:** a case declares its authored discrepancy pairs (evidence A × evidence B leads to a discrepancy ID plus an exchange). Comparing an unauthored pair returns a neutral "no conflict" event.
- **Time:** daylight is a budget. Each action has a time cost and the qadi referral a large one. When daylight is exhausted the remaining queue goes home. Turning off time pressure stops time advancing from actions while keeping the phases.
- **Economy:** all numbers come from one tuning table (GDD §5.7 placeholders). Bread cost is derived from the Bread Price Index.
- **Persistence:** the core can serialise and restore its full state. The view saves a snapshot at the start of each day to browser storage.

### Module: Case content
- One data file per case, plus one file per day listing the visitor order, the Crier lines, the decrees and the unlocks, following GDD §6 Act I.
- Validated when loaded against a schema: tools, verdicts and rules referenced must be unlocked by that day; every texture key must exist in the asset manifest; the fiqh tag must be one of R1–R14 with a review status.
- Content for Days 1–10 covers the GDD §6 table and all Appendix A cases set in Act I (1-3, 2-1, 3-4, 4-2, 5-3, 7-2, 9-2), with roughly a third of cases honest. Any case beyond the GDD's samples is drafted with fiqh status "pending review".

### Module: Asset manifest
- Maps texture keys to file paths using the AssetsTODO IDs (the ID is the file basename and the Phaser key).
- The preloader loads what exists. Any key that is missing gets a generated placeholder: a box of the listed size, drawn with its key as a label. Missing assets never crash the game.
- Visitor portraits are looked up by character and expression, with an optional blink frame swapped in for ~120 ms on a fixed per-character interval. Blinking is presentation only and never touches the core.

### Module: Phaser presentation (thin)
- Scenes: Boot/Preload, Crier (morning), Booth (cases and noon break), Warehouse, Home (evening), Ending (Dismissed, The Empty Table), Debug day-select.
- Scenes translate pointer gestures into core actions and render core events and state. They hold no game rules.
- Code-drawn effects as listed in AssetsTODO §1: the light beam, the saffron bleed and milk spreading (animating toward the generated end-frames), the colour grade, scale motion, the magnifier lens.
- Text is rendered with web fonts: a readable body face for all gameplay text and a decorative face for headers only. A text-size option scales the gameplay text.
- All player-facing strings live in string tables (English only in P1) so that Persian can be added later without code changes.
- Placeholder sound effects only for sounds that carry a tell (solid/hollow knock) and for the stamp. Every tell-carrying sound also shows a subtitle.

## Testing Decisions

- **What a good test is:** it drives only the Campaign core's public interface (start, actions, state, events) and asserts on observable results: verdict outcomes, wages, citations, hidden-state changes, Crier lines on later days, tilt direction, test profiles. It never reaches into internal structures, so the core can be refactored freely.
- **Seam 1, Campaign core (the main seam):**
  - Scenario tests play authored cases end to end from the real content files. Each Act I case from Appendix A gets one test per meaningful verdict. For example: Case 1-3, hollow stone vs official weight, tilts toward the official pan, the tap gives a hollow knock, Approve leads to Bazaar Trust −1 and the Abbas line in the Day 2 Crier.
  - Twist-pair tests: Case 3-4 vs Case 4-2 (same numbers, opposite verdicts), and Case 7-2 with and without the buyback clause (Reject vs Refer to qadi).
  - System tests: three citations in a day dock the wage; accumulated citations reach Dismissed; daylight runs out and the remaining queue goes home unpaid; the qadi referral uses up daylight; a pocketed bribe makes tainted coins appear in the purse and stay separate; ruling against a briber drops Standing; ignoring the grain warehouse raises the Bread Price Index and the bread expense on later days; an unpaid family need eventually leads to The Empty Table.
  - Determinism test: replaying the same action log from the same snapshot gives identical state. A save/restore round trip gives identical state.
- **Seam 2, content and asset validation:** one test loads every case and day file through the real loader and asserts that each passes the schema and unlock rules, and that every texture key it references exists in the asset manifest. (It checks the key, not the PNG on disk: placeholders cover missing files.)
- **Not tested:** Phaser scenes, rendering, animation and input mapping. These are checked by playtesting.
- **Prior art:** none. This is a greenfield repo, and these tests set the pattern.

## Out of Scope

- Acts II and III (Days 11–30): forward sales, sarf, mudaraba, ijara, palace decrees, winter, khums (Day 20).
- The Codex (in-game encyclopedia) and the rulebook's links into it.
- Mirza Hasan's notebook as an evidence board. P1 covers only finding it on Day 10.
- Endings other than Dismissed and The Empty Table.
- The warehouse puzzle design. P1 warehouses are an inspection scene with a direct verdict choice, marked `REVISE` in AssetsTODO.
- Assets tagged `SLICE` and `ALPHA`: final Crier and Home art, the family portrait sets, the UI kit polish, act title cards. P1 uses placeholders or `P1` art.
- Music, ambience, voice, the calls to prayer. Only the placeholder tell and stamp sounds are included.
- Persian text, RTL layout and other languages. Strings are externalised but English only.
- Difficulty modes (Story / Muhtasib) and Ali's apprentice hints. Only the time-pressure toggle is included.
- The coffeehouse, Community Fund effects beyond being tracked, blackmail events, multiple save slots, and mobile-specific layout tuning.

## Further Notes

- Every case ruling is "Pending review" (GDD §13.1). The prototype can be playtested, but nothing ships until the consultant signs off. `REVIEW-FIQH` assets (lottery ticket, pigeons, race prize) are used in P1 as placeholders pending that decision.
- All economy numbers are GDD placeholders. P1 exists partly to find out whether they work, so they must stay in the single tuning table.
- Content volume is the long pole: about 50–70 Act I cases at 5–7 visitors a day. Drafting cases beyond the GDD's samples is part of this work and should follow the GDD §6 twist for each day.
- Glossary terms (Case, Visitor, Tell, Verdict, Archetype, Codex, Generator) are defined in `CONTEXT.md`. Code and content should use them.

## Comments

- 2026-10-27 — **Decision (user): the game is in Persian.** This supersedes "English only in P1" above and the Out of Scope line on Persian text/RTL. All player-facing text (string tables in `src/strings/fa.ts`, case content, Crier lines, digits) is Persian and rendered right to left. Body face Vazirmatn; decorative headers in Nastaliq (Noto Nastaliq Urdu). Code identifiers, texture keys and developer-facing errors stay English. Other languages remain out of scope.
