# Muhtasib

A narrative inspection game set in a Safavid-inspired bazaar: the player, as market inspector, judges visitors' goods and contracts. This glossary fixes the words used across the GDD, the asset list and (later) the code.

## Language

### Play

**Case**:
One authored puzzle at the booth: a visitor, what they present, their claim, the tell, the correct verdict and its consequences.
_Avoid_: Level, encounter, ticket

**Visitor**:
Anyone who appears in the booth window to present a case.
_Avoid_: Customer, NPC, client

**Tell**:
The discrepancy in a case that reveals the cheat; honest cases have none.
_Avoid_: Clue, flaw

**Verdict**:
The ruling the player stamps on a case (Approve, Reject, Fine & confiscate, Reject with advice, Order to sell, Refer to qadi).
_Avoid_: Decision, outcome

**Codex**:
The optional, illustrated in-game encyclopedia that unlocks one entry per rule.
_Avoid_: Encyclopedia, wiki, glossary (and never the image tool — see **Generator**)

### Cast

**Named character**:
A recurring character from GDD §7, with their own portrait set and several expressions.
_Avoid_: Hero, main NPC

**One-off visitor**:
A visitor written uniquely for one case (e.g. Abbas the grocer), with a single portrait.

**Archetype**:
A reusable generic visitor portrait (e.g. "farmer", "porter") that case authors assign to unnamed visitors.
_Avoid_: Generic NPC, filler

### Art pipeline

**Generator**:
The AI image tool (OpenAI Codex) that produces the 2D art.
_Avoid_: Codex (reserved for the in-game encyclopedia)

**Style anchor**:
The first approved image, attached as the style reference to every later generator prompt so the whole game looks consistent.
_Avoid_: Moodboard, reference sheet

**Milestone tag**:
The earliest production milestone that needs an asset: `P1`, `SLICE` or `ALPHA`.
