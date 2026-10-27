# MUHTASIB — 2D Asset List (AssetsTODO)

The bill of materials for every 2D image the Phaser build needs, with a ready-to-paste prompt for each. Images are made by **the generator** (OpenAI Codex image generation). "Codex" on its own always means the in-game encyclopedia — see [CONTEXT.md](CONTEXT.md).

Source of truth for content: [GDD.md](GDD.md) v0.1. When the GDD changes, update this file.

---

## 1. How to use this file

1. **Generate the style anchor first** (§4). Iterate until it's right. Nothing else starts before it is approved.
2. Work **top-down by milestone tag**: all `P1`, then `SLICE`, then `ALPHA`.
3. Every prompt is built from **shared blocks** (§3) plus the asset's own text. Expand `{STYLE}`, `{SPRITE}` etc. verbatim, then **attach the style anchor image** as the reference. (If the generator is reading this file directly, it can expand the blocks itself.)
4. Characters: generate the **base** (neutral) portrait first, then make every other expression and every blink as an **edit of that base** (`{EDIT}` / `{BLINK}` blocks). Never generate an expression from scratch: faces drift.
5. Save the accepted image at the listed path with the listed size. Keep rejected tries and work files in `art-src/`, never in `assets/`.
6. Tick the checkbox when the file is in `assets/` and has been seen in the game.

### Conventions

| Thing | Rule |
|---|---|
| Base resolution | 1920×1080 landscape, Phaser `Scale.FIT`. All sizes below are **1×** of that layout: generate at exactly the listed size. |
| ID | lowercase kebab-case; `<subject>_<variant>` for variants. **ID = file basename = Phaser texture key.** |
| Path | `assets/<category>/<id>.png` |
| Transparency | `T` = transparent PNG background, `—` = opaque |
| Text | **No text in any image** (GDD §9, decision Q4). Headings, deed text, labels, logo lettering are set by Phaser with fonts. |
| Milestone tags | `P1` rules prototype (Days 1–10 playable) · `SLICE` vertical slice (one full day, final art) · `ALPHA` full 30 days |
| Flags | `REVIEW-FIQH` = needs the fiqh/cultural consultant before shipping (GDD §13). `REVISE` = provisional, revisit once the related design is done. |
| Invented details | Character entries separate **From GDD** facts from **Invented** details. Veto or edit invented details freely before generating. |

### Things drawn in code, not generated

So nobody generates them by mistake:

- The **skylight light beam** (clock and mood): an additive gradient. Only the dust-mote texture inside it is generated.
- **Saffron bleed and milk-drop spreading** behaviour: particles and masks. Only the start/end reference frames are generated.
- **Colour grading** per time of day and per act.
- **Scale motion** (beam tilt, pan swing), **magnifier lens** zoom, **red thread** on the evidence board.
- All **text**, including nasta'liq/shekasteh headers, margin clauses and numbers.

---

## 2. Screen layout reference (booth)

```
y=0    ┌──────────────────────────────────────────────┐
       │  BOOTH WINDOW  — bazaar view (back)           │  booth-bazaar-view   1920×470
       │        visitor portrait(s) stand here         │  portraits 384×512, bottom-centre anchored at y≈470
       │  window frame (front, opening transparent)    │  booth-window-frame  1920×470
y≈430  ├──────────── counter ledge ─────────────────────┤  booth-counter       1920×90 (covers visitor's wrists)
y≈470  │                                              │
       │  DESK — tools, documents, coins, stamps       │  desk-surface        1920×610
       │                                              │
y=1080 └──────────────────────────────────────────────┘
```

- The visitor zone is the upper ~43% of the screen (the GDD's "upper third", widened slightly so faces read at 1×).
- Two-visitor cases (e.g. Haj Samad + Naser) put two portraits side by side at x≈760 and x≈1160. Every portrait must therefore keep its figure inside its own 384-px canvas.
- Documents are generated at **reading size** and shown scaled down when lying on the desk, full size when picked up.

---

## 3. Shared prompt blocks

Paste these verbatim wherever a prompt references them.

**`{STYLE}`**
> Persian miniature painting in the 17th-century Safavid Isfahan school of Reza Abbasi, adapted for a video game. Flowing calligraphic ink outlines of varying weight; flat perspective; flat areas of opaque mineral-pigment colour — lapis blue, saffron yellow, vermilion, malachite green, ochre, ivory, soft rose — with burnished gold-leaf accents; fine patterning on fabrics; soft pigment modelling only, no cast shadows, no photorealism, no 3D rendering, no airbrush gradients; subtle aged-paper grain. Figures have distinct, individual faces and body shapes (not uniform moon faces) and read clearly at small size. Match the attached style reference image in line, palette and finish.

**`{NO-TEXT}`**
> Absolutely no letters, words, numbers, calligraphy, inscriptions, signatures or watermarks anywhere in the image. Any area meant for writing is left blank.

**`{SPRITE}`**
> A single isolated object, centred, on a fully transparent background (PNG with alpha). No ground, no backdrop, no drop shadow, no frame. The whole object fits inside the canvas with a small even margin.

**`{PORTRAIT}`**
> Half-length portrait from the top of the head to the waist, three-quarter view turned slightly toward the viewer's left, eyes on the viewer. Both forearms and hands rest along the bottom edge of the canvas as if on a shop counter. Fully transparent background. The top of the head is about 24 px below the top of the canvas; the figure is centred and stays inside the canvas width; nothing is cropped except below the waist.

**`{FIGURE}`** (home, crier, scene figures)
> Full-length figure in the pose described, on a fully transparent background, no ground shadow. The whole figure fits inside the canvas with a small margin.

**`{SCENE}`**
> Full-screen game background painted edge to edge, no border, no painted frame, no vignette. Keep important detail out of the outer 5% (phone safe area). No people unless stated.

**`{EDIT}`**
> Edit the attached base image. Keep exactly the same character, face shape, age, clothing, colours, pose, framing, canvas size and transparent background. Change only what is described here:

**`{BLINK}`**
> Edit the attached image. Close the eyes naturally (lids lowered, lashes visible). Change absolutely nothing else — same pixels everywhere except the eyes.

Every prompt implicitly ends with `{NO-TEXT}`.

---

## 4. Style anchor

### [ ] `style-anchor` — P1 (not shipped)
- **File:** `art-src/style-anchor.png` · 1920×1080 · —
- **Use:** The reference image attached to every later prompt. Also a mock-up of the Day 1 booth. Not loaded by the game.
- **Prompt:** {STYLE} {SCENE} A first-person view from inside a market inspector's wooden booth in a great covered Persian bazaar in autumn. Upper part: an arched booth window opening onto a vaulted brick bazaar corridor lit by a shaft of golden light from a domed skylight; shopfronts with copper pots and spice sacks across the corridor. In the window, behind a wooden counter, stands Abbas, a plump middle-aged grocer with a round face, a short black beard, a brown felt cap and an ochre robe, hands resting on the counter, smiling a little too broadly. Lower part (the bottom 55%): the inspector's worn walnut desk seen from above in flat miniature perspective, with a brass balance scale with two pans, a row of bronze weights, a blank cream parchment deed with a gold-and-lapis border, a reed pen and inkwell, and a small cloth bag of rice. Warm, inviting, readable. Every document is blank.

---

## 5. Booth (bazaar scene)

### [ ] `booth-bazaar-view` — P1
- **File:** `assets/booth/booth-bazaar-view.png` · 1920×470 · —
- **Use:** Back layer seen through the booth window. Visitors stand in front of it. Colour-graded per time of day and act in code.
- **Prompt:** {STYLE} {SCENE} A wide, shallow view across a vaulted brick corridor of a covered Safavid bazaar: rows of arched shop alcoves (hojreh) opposite with copper pots, rolled carpets, spice sacks and hanging lamps; a domed skylight at the top centre with its round opening; patterned tilework spandrels in lapis and turquoise. Empty of people. Calm, symmetrical, with the central area simple enough that a figure standing in front of it reads clearly.

### [ ] `booth-window-frame` — P1
- **File:** `assets/booth/booth-window-frame.png` · 1920×470 · T
- **Use:** Front layer framing the window. The central opening is transparent so the visitor and bazaar view show through.
- **Prompt:** {STYLE} {SPRITE} The inside of a booth's window frame seen straight on, filling the full canvas width: carved walnut posts left and right with geometric girih lattice panels, and a carved pointed arch lintel across the top with inlaid bone and brass studs. The large central arch-shaped opening is completely transparent. The bottom edge is open (a counter will sit there).

### [ ] `booth-counter` — P1
- **File:** `assets/booth/booth-counter.png` · 1920×90 · T
- **Use:** The ledge in front of visitors; it covers the bottom of every portrait (their wrists).
- **Prompt:** {STYLE} {SPRITE} A long, straight wooden shop-counter ledge seen from the front, spanning the full canvas width: polished walnut top with worn edges, a band of carved rosettes on the front face, brass corner fittings.

### [ ] `desk-surface` — P1
- **File:** `assets/booth/desk-surface.png` · 1920×610 · —
- **Use:** The play surface where every tool and document lies.
- **Prompt:** {STYLE} {SCENE} A worn walnut writing desk seen from directly above in flat perspective, filling the canvas: planks with visible grain, ink stains, small scratches and coin rings; a faded red-and-indigo kilim runner across the left third; a brass inkwell recess at the top right. Mostly open, uncluttered surface. Warm and tactile.

### [ ] `drawer_closed` — P1
- **File:** `assets/booth/drawer_closed.png` · 600×200 · T
- **Use:** The desk drawer, bottom right. Drop target for pocketing bribes (GDD §5.6).
- **Prompt:** {STYLE} {SPRITE} The front of a closed walnut desk drawer seen from above at the desk's near edge, with a brass ring pull and a small brass keyhole plate.

### [ ] `drawer_open` — P1
- **File:** `assets/booth/drawer_open.png` · 600×260 · T
- **Use:** Open state of the drawer, with an empty interior where pocketed coins appear.
- **Prompt:** {EDIT} The drawer is now pulled open toward the viewer, showing an empty interior of plain wood lined with worn dark-green felt.

### [ ] `drawer_hidden-compartment` — P1
- **File:** `assets/booth/drawer_hidden-compartment.png` · 600×260 · T
- **Use:** Day 10: the false bottom where Mirza Hasan's notebook is found.
- **Prompt:** {EDIT} Use `drawer_open` as the base. The felt floor of the drawer is lifted at one corner, revealing a dark hidden compartment beneath, empty.

### [ ] `booth-shutter-overlay` — SLICE
- **File:** `assets/booth/booth-shutter-overlay.png` · 1920×470 · T
- **Use:** Noon break and sunset: wooden shutters half-drawn across the window.
- **Prompt:** {STYLE} {SPRITE} Two painted wooden folding shutters drawn halfway across an arched window from left and right, filling the full canvas, with geometric carving and faded lapis paint. The centre gap is transparent.

### [ ] `booth-overlay_late-autumn` — ALPHA
- **File:** `assets/booth/booth-overlay_late-autumn.png` · 1920×470 · T
- **Use:** Act II layer over the bazaar view: drifted leaves, one shop opposite shuttered.
- **Prompt:** {STYLE} {SPRITE} A transparent overlay matching a 1920×470 bazaar corridor view: a scatter of dry plane-tree leaves along the bottom edge, and one closed wooden shop shutter placed in a shop alcove left of centre. Everything else transparent.

### [ ] `booth-overlay_winter` — ALPHA
- **File:** `assets/booth/booth-overlay_winter.png` · 1920×470 · T
- **Use:** Act III layer over the bazaar view.
- **Prompt:** {STYLE} {SPRITE} A transparent overlay matching a 1920×470 bazaar corridor view: snow heaped on the rim of the central domed skylight with small icicles, a thin drift of snow at the bottom edge, two closed shop shutters, and a glowing charcoal brazier in one open shop alcove right of centre. Everything else transparent.

### [ ] `crowd-passersby_autumn` — ALPHA
- **File:** `assets/booth/crowd-passersby_autumn.png` · 1920×300 · T
- **Use:** Optional ambient strip of small distant shoppers that scrolls slowly across the bazaar view.
- **Prompt:** {STYLE} {SPRITE} A horizontal frieze of small, distant bazaar passers-by walking left and right in profile: men in robes and turbans, women in chadors, a porter with a load, a boy with a goat. Evenly spaced across the full canvas width, all feet on one baseline, muted colours so they sit in the background.

### [ ] `crowd-passersby_winter` — ALPHA
- **File:** `assets/booth/crowd-passersby_winter.png` · 1920×300 · T
- **Use:** Act III version: fewer, hunched, wrapped up.
- **Prompt:** {EDIT} Use `crowd-passersby_autumn` as the base. Fewer figures, hunched, wrapped in heavy wool cloaks and shawls, one carrying firewood, one carrying a single loaf.

### [ ] `fx-dust-motes` — SLICE
- **File:** `assets/fx/fx-dust-motes.png` · 512×512 · T
- **Use:** A tiling texture of floating dust inside the code-drawn skylight beam.
- **Prompt:** {STYLE} {SPRITE} Seamlessly tileable texture of tiny, soft, golden-white dust specks of varied size scattered evenly across the transparent canvas. Nothing else.

---

## 6. Desk tools

### Scale & weights (Day 1, pan swap Day 3)

### [ ] `scale-post` — P1
- **File:** `assets/tools/scale-post.png` · 220×420 · T
- **Use:** The fixed upright of the official balance. The beam pivots at its top.
- **Prompt:** {STYLE} {SPRITE} The upright stand of a brass balance scale, without beam or pans: a round stepped brass base engraved with arabesques, a slender column, and a small pivot cradle shaped like a bird's head at the top.

### [ ] `scale-beam` — P1
- **File:** `assets/tools/scale-beam.png` · 620×60 · T
- **Use:** The pivoting beam; Phaser rotates it about its centre. The pans hang from its tips.
- **Prompt:** {STYLE} {SPRITE} A perfectly horizontal, symmetrical brass balance beam on its own: an elegant tapering bar with a central pivot ring, a small pointer needle rising from the centre, and a hook ring at each end. Exactly symmetrical left to right.

### [ ] `scale-pan` — P1
- **File:** `assets/tools/scale-pan.png` · 260×220 · T
- **Use:** One pan with its three chains, gathered to a single ring at top-centre. Used for both sides.
- **Prompt:** {STYLE} {SPRITE} A shallow round brass scale pan seen from slightly above, hanging from three fine chains that meet at a single small ring at the top centre of the canvas. The pan is empty and shows a little patina.

### [ ] `merchant-scale-beam` — P1
- **File:** `assets/tools/merchant-scale-beam.png` · 560×60 · T
- **Use:** A merchant's own hand balance. Day 3 rigged scale: in code one arm is longer; the art must allow it to read as "almost right".
- **Prompt:** {STYLE} {SPRITE} A plain, slightly dented iron-and-brass merchant's balance beam with a leather hanging loop at the centre and hook rings at both ends. Horizontal. Cheaper and rougher than an official scale.

### [ ] `merchant-scale-pan` — P1
- **File:** `assets/tools/merchant-scale-pan.png` · 220×200 · T
- **Use:** The pan for the merchant's balance, used on both sides.
- **Prompt:** {STYLE} {SPRITE} A small hammered copper scale pan, dented, hanging from three cords that meet at a ring at the top centre. Empty.

### [ ] `weight-official_1-man` — P1
- **File:** `assets/tools/weight-official_1-man.png` · 120×110 · T
- **Use:** The sealed official reference weight (GDD Appendix A, Case 1-3).
- **Prompt:** {STYLE} {SPRITE} A heavy bronze hexagonal weight with a domed top and a small lifting knob, stamped on top with a lead seal showing a balanced-scale emblem (no letters). Polished, authoritative.

### [ ] `weight-official_half-man` — P1
- **File:** `assets/tools/weight-official_half-man.png` · 96×90 · T
- **Prompt:** {EDIT} Use `weight-official_1-man` as the base. The same weight at a smaller size, so the object fills less of the canvas.

### [ ] `weight-official_quarter-man` — P1
- **File:** `assets/tools/weight-official_quarter-man.png` · 80×74 · T
- **Prompt:** {EDIT} Use `weight-official_1-man` as the base. The same weight, smaller again.

### [ ] `weight-official_eighth-man` — P1
- **File:** `assets/tools/weight-official_eighth-man.png` · 64×60 · T
- **Prompt:** {EDIT} Use `weight-official_1-man` as the base. The same weight, the smallest size.

### [ ] `weight-stone` — P1
- **File:** `assets/tools/weight-stone.png` · 120×110 · T
- **Use:** A merchant's stone weight. The **hollow stone uses this same sprite**: it must look identical (GDD Day 1 twist). The difference is in sound and weight only.
- **Prompt:** {STYLE} {SPRITE} A smooth, dark grey river-stone weight, roughly hexagonal with a flattened top, polished by handling, with a small iron lifting ring set into the top.

### [ ] `weight-stone_filed` — P1
- **File:** `assets/tools/weight-stone_filed.png` · 120×110 · T
- **Use:** A filed-down weight, with a subtle tell visible to an attentive player.
- **Prompt:** {EDIT} Use `weight-stone` as the base. Add faint parallel file scratches and one slightly flattened, paler facet on the lower right side. Subtle.

### [ ] `weight-stone_hollow-detail` — P1
- **File:** `assets/tools/weight-stone_hollow-detail.png` · 512×512 · T
- **Use:** The magnifier close-up (Day 4+) of the hollow stone: a plugged seam.
- **Prompt:** {STYLE} {SPRITE} An extreme close-up of the underside of a dark grey stone weight, filling a circular area: a neatly hidden round plug of slightly different stone, with a hairline seam filled with grey wax around it.

### Rulebook (Day 1)

### [ ] `rulebook_closed` — P1
- **File:** `assets/tools/rulebook_closed.png` · 300×400 · T
- **Use:** The *Daftar-e Ahkam* lying on the desk. Its title is set by Phaser.
- **Prompt:** {STYLE} {SPRITE} A closed bound book seen from directly above: a deep lapis-blue leather cover with a gold-tooled central medallion and corner pieces, a leather flap and a small strap, with an empty oval cartouche on the cover for a title. Slightly worn corners.

### [ ] `rulebook_open` — P1
- **File:** `assets/tools/rulebook_open.png` · 1200×800 · T
- **Use:** The reading view, a double spread. Rules text, tabs and Codex links are drawn by Phaser.
- **Prompt:** {STYLE} {SPRITE} An open book seen from directly above, a double-page spread: cream paper pages with thin gold-and-lapis ruled borders, an empty heading cartouche at the top of each page, and large completely blank writing areas. A lapis leather cover is visible at the edges and the gutter is shaded softly in the centre.

### [ ] `rulebook-tab` — P1
- **File:** `assets/tools/rulebook-tab.png` · 120×60 · T
- **Use:** A topic tab sticking out of the rulebook edge, re-tinted per topic in code; the label is text. (Tinting isn't the only cue, since each tab carries a text label.)
- **Prompt:** {STYLE} {SPRITE} A small cloth bookmark tab with a rounded end, in plain ivory silk with a thin gold edge, laid horizontally. Blank.

### Water bowl & drop slate (Day 2)

### [ ] `water-bowl` — P1
- **File:** `assets/tools/water-bowl.png` · 280×200 · T
- **Use:** The saffron test. Colour bleed is drawn in code inside the water area.
- **Prompt:** {STYLE} {SPRITE} A wide, shallow glazed ceramic bowl seen from above at a slight angle, white glaze with cobalt-blue floral painting on the rim, filled with clear still water. A pale, simple water surface so colour added later reads clearly.

### [ ] `drop-slate` — P1
- **File:** `assets/tools/drop-slate.png` · 260×200 · T
- **Use:** The milk drop test surface.
- **Prompt:** {STYLE} {SPRITE} A small rectangular tablet of smooth dark slate with a thin wooden frame, seen from directly above, matte and plain.

### [ ] `fx-saffron-bleed_slow` — P1
- **File:** `assets/fx/fx-saffron-bleed_slow.png` · 256×256 · T
- **Use:** End frame for **genuine** saffron: slow, golden-yellow threads of colour. The code animates the growth toward this frame.
- **Prompt:** {STYLE} {SPRITE} Seen from above: a few dark red saffron threads in water, each slowly releasing thin, delicate, golden-yellow wisps of colour that curl outward. Mostly transparent around the wisps.

### [ ] `fx-saffron-bleed_fast` — P1
- **File:** `assets/fx/fx-saffron-bleed_fast.png` · 256×256 · T
- **Use:** End frame for **dyed fake** saffron: an instant red cloud, and the threads turn pale. Shape and texture differ from the genuine frame, not only colour (GDD §11).
- **Prompt:** {STYLE} {SPRITE} Seen from above: a few pale, washed-out threads in water surrounded by a dense, blotchy, uniform red-orange cloud of dye with hard edges, spread wide. Mostly transparent outside the cloud.

### [ ] `fx-milk-drop_holding` — P1
- **File:** `assets/fx/fx-milk-drop_holding.png` · 128×128 · T
- **Use:** End frame for pure milk on the slate: a domed bead.
- **Prompt:** {STYLE} {SPRITE} A single round, domed, opaque white drop of milk seen from above, holding its shape, with a small bright highlight.

### [ ] `fx-milk-drop_running` — P1
- **File:** `assets/fx/fx-milk-drop_running.png` · 128×128 · T
- **Use:** End frame for watered milk: a flat, translucent smear.
- **Prompt:** {STYLE} {SPRITE} A thin, flat, translucent bluish-white smear of watery milk seen from above, running into an irregular trailing shape, no highlight.

### Magnifier & seal registry (Day 4)

### [ ] `magnifier` — P1
- **File:** `assets/tools/magnifier.png` · 220×320 · T
- **Use:** The draggable lens. The zoomed view inside it is masked in code, so the glass must be clear.
- **Prompt:** {STYLE} {SPRITE} A brass-rimmed magnifying glass with a carved bone handle, seen from above; the round lens is completely clear and transparent, showing only a subtle rim highlight.

### [ ] `seal-registry_closed` — P1
- **File:** `assets/tools/seal-registry_closed.png` · 300×400 · T
- **Prompt:** {STYLE} {SPRITE} A closed tall ledger seen from above, bound in oxblood leather with brass corner guards and a blind-tooled border, with an empty title cartouche.

### [ ] `seal-registry_open` — P1
- **File:** `assets/tools/seal-registry_open.png` · 1200×800 · T
- **Use:** The reading view. Phaser places seal impressions and names in the empty boxes.
- **Prompt:** {STYLE} {SPRITE} An open ledger double-page spread seen from above: cream pages ruled into a grid of six empty square boxes per page, with thin red ruling lines, the boxes completely blank. Oxblood leather edges visible.

### Seals

Seals are emblem seals (no lettering). Each comes as a genuine impression; key guilds also have a **forged** twin with one small difference for the magnifier.

| ID | Tag | Emblem | Forgery difference (`_forged`) |
|---|---|---|---|
| `seal-guild-spice` | P1 | a pomegranate inside an eight-pointed star | one point of the star missing |
| `seal-guild-cloth` | P1 | a spindle crossed with a shuttle in a circle | the shuttle points the other way |
| `seal-guild-grain` | P1 | a sheaf of wheat in a scalloped circle | 6 ears instead of 7 |
| `seal-guild-copper` | P1 | a hammer over a ewer in a hexagon | — |
| `seal-guild-moneychangers` | ALPHA | two coins over a balance in a lozenge | — |
| `seal-guild-dairy` | P1 | a ewe beneath a crescent of dots | — |
| `seal-muhtasib` | P1 | a balanced scale inside a plain square | — |
| `seal-qadi` | P1 | a closed book on a stand inside an arch | — |
| `seal-palace` | P1 | a lion and sun inside a ring of rosettes | — |
| `seal-samad` | P1 | a turquoise-coloured personal seal: a cypress tree in an oval | — |

For every row, and for every `_forged` twin:

- [ ] base · [ ] `_forged` where listed
- **File:** `assets/seals/<id>.png` · 220×220 · T
- **Use:** Stamped impressions on documents and in the registry. Each must be readable at 110×110 on the desk.
- **Prompt (base):** {STYLE} {SPRITE} A single round-edged ink seal impression in deep red ink on transparent background, as pressed into paper, with slightly uneven ink texture: {Emblem}. Bold and simple so it reads at small size. No letters.
- **Prompt (`_forged`):** {EDIT} Use the genuine seal as the base. Change only this: {Forgery difference}. Ink slightly blotchier.

### Qadi referral (Day 3)

### [ ] `qadi-referral-scroll` — P1
- **File:** `assets/tools/qadi-referral-scroll.png` · 180×260 · T
- **Use:** Dragging a case onto it refers the case to the qadi.
- **Prompt:** {STYLE} {SPRITE} A rolled cream paper scroll tied with a dark green silk cord and a small wax seal, lying in a small carved wooden tray, seen from above.

### Debtors' ledger (Day 7)

### [ ] `debtors-ledger_closed` — P1
- **File:** `assets/tools/debtors-ledger_closed.png` · 300×400 · T
- **Prompt:** {STYLE} {SPRITE} A closed thick account book seen from above: a dark brown goatskin cover, worn, tied with a leather thong, with an empty title cartouche.

### [ ] `debtors-ledger_open` — P1
- **File:** `assets/tools/debtors-ledger_open.png` · 1200×800 · T
- **Use:** Names and debts are set by Phaser. Rows are clickable for cross-referencing.
- **Prompt:** {STYLE} {SPRITE} An open account book double spread seen from above: off-white pages ruled with faint horizontal lines into many blank rows and two blank columns per page, a thumb-worn page edge, a few ink spots. Writing areas blank.

### Warehouse warrant (Day 9)

### [ ] `warrant` — P1
- **File:** `assets/docs/warrant.png` · 640×880 · T
- **Prompt:** {STYLE} {SPRITE} An official document on stiff ivory paper seen from directly above, with an imposing illuminated border of gold and vermilion floral scrollwork, a large empty heading cartouche at the top, a blank writing area, and two empty circles at the bottom for seals. A red silk ribbon is threaded through the bottom edge.

### Mirza Hasan's notebook (Day 10)

### [ ] `notebook_closed` — P1
- **File:** `assets/tools/notebook_closed.png` · 260×340 · T
- **Prompt:** {STYLE} {SPRITE} A small, battered pocket notebook seen from above: a stained, water-marked tan leather cover, a cord wrapped around it, corners chewed, a pressed dry plane leaf sticking out of the pages.

### [ ] `notebook_open` — P1
- **File:** `assets/tools/notebook_open.png` · 1200×800 · T
- **Use:** Reading his notes (the text is set by Phaser).
- **Prompt:** {STYLE} {SPRITE} The same small notebook opened flat as a double spread seen from above, enlarged to fill the canvas: yellowed, water-stained pages that are blank except for a few ink blots, a small faded sketch of a grain sack in one corner, and a torn stub where a page was ripped out.

### Stamps & verdicts

Each verdict has a stamp (handle + carved head, on the desk) and an ink impression (on documents). The impressions use **distinct emblems**, so verdicts never depend on ink colour alone. Labels are drawn underneath by Phaser.

| Verdict | ID stem | Unlock | Emblem | Ink |
|---|---|---|---|---|
| Approve | `approve` | Day 1 | a balanced scale | lapis blue |
| Reject | `reject` | Day 1 | a reed pen broken in two | vermilion |
| Fine & confiscate | `fine` | Day 1 | a coin with a chain through it | black |
| Reject with advice | `advice` | Day 5 | an open hand holding a small leaf | malachite green |
| Order to sell | `order-to-sell` | Day 9 | a wheat sheaf above an open door | ochre |
| Refer to qadi | `refer` | Day 3 | a closed book on a reading stand | dark green |

For each row (Tag P1):

- [ ] `stamp_<stem>` — **File:** `assets/stamps/stamp_<stem>.png` · 160×200 · T
  - **Prompt:** {STYLE} {SPRITE} A wooden hand stamp seen from slightly above: a turned walnut handle with a brass collar, standing upright on its carved base, which has a small inset showing {Emblem}. Each stamp has a differently shaped handle knob so they can be told apart.
- [ ] `ink_<stem>` — **File:** `assets/stamps/ink_<stem>.png` · 280×280 · T
  - **Prompt:** {STYLE} {SPRITE} A single bold rubber-stamp-like ink impression on transparent background, in {Ink} ink with slightly uneven texture and a double circular border: {Emblem} in the centre. No letters.

### [ ] `ink-pad` — P1
- **File:** `assets/stamps/ink-pad.png` · 200×140 · T
- **Prompt:** {STYLE} {SPRITE} A small open brass box containing a dark felt ink pad, seen from above, lid hinged back.

### Coins, purse & bribes (Day 1 wages, Day 8 bribes)

### [ ] `coin-shahi` — P1
- **File:** `assets/coins/coin-shahi.png` · 64×64 · T
- **Prompt:** {STYLE} {SPRITE} A small, thin, slightly irregular silver coin seen face-on, bright and clean, with a simple floral rosette and a beaded rim. No letters.

### [ ] `coin-abbasi` — P1
- **File:** `assets/coins/coin-abbasi.png` · 80×80 · T
- **Prompt:** {STYLE} {SPRITE} A larger, thicker silver coin seen face-on, bright and clean, with a lion-and-sun motif and a beaded rim. No letters.

### [ ] `coin-shahi_tainted` — P1
- **File:** `assets/coins/coin-shahi_tainted.png` · 64×64 · T
- **Use:** Darker **and** marked: a soot smudge plus a clipped edge, so it doesn't rely on colour alone (GDD §5.6, §11).
- **Prompt:** {EDIT} Use `coin-shahi` as the base. The silver is dull and darkened, with a sooty grey smudge across one side, and a small bite clipped out of the rim at the upper right.

### [ ] `coin-abbasi_tainted` — P1
- **File:** `assets/coins/coin-abbasi_tainted.png` · 80×80 · T
- **Prompt:** {EDIT} Use `coin-abbasi` as the base. The silver is dull and darkened, with a sooty grey smudge, and a small bite clipped out of the rim at the upper right.

### [ ] `bribe-pouch_closed` — P1
- **File:** `assets/coins/bribe-pouch_closed.png` · 160×160 · T
- **Use:** Appears among a visitor's papers (Day 8+). Drag it back to return it, or into the drawer to pocket it.
- **Prompt:** {STYLE} {SPRITE} A small, plump drawstring pouch of rich plum-coloured velvet, tied with a gold cord, seen from slightly above, heavy with coins.

### [ ] `bribe-pouch_open` — P1
- **File:** `assets/coins/bribe-pouch_open.png` · 160×160 · T
- **Prompt:** {EDIT} The pouch now lies open with its cord loosened, a few dull silver coins spilling out of the mouth.

### [ ] `purse-yusuf` — P1
- **File:** `assets/coins/purse-yusuf.png` · 160×160 · T
- **Use:** Yusuf's own purse on the desk and in the Home ledger.
- **Prompt:** {STYLE} {SPRITE} A small, plain, much-mended brown leather coin purse with a simple drawstring, flat and almost empty, seen from above.

### [ ] `coin-pile` — SLICE
- **File:** `assets/coins/coin-pile.png` · 160×120 · T
- **Use:** The wage total in the evening ledger.
- **Prompt:** {STYLE} {SPRITE} A small neat stack and scatter of clean silver coins, seen from slightly above.

---

## 7. Documents

Every document is **blank parchment**: border, empty heading cartouche, empty writing area, a wide blank **right margin** (for margin clauses such as Case 3-4), and empty circles where seals go. All text is set by Phaser. Generated at reading size and scaled down on the desk.

Shared prompt for this section, written as **`{DOC}`**:
> {STYLE} {SPRITE} A single sheet of document paper seen from directly above, perfectly flat and rectangular, filling the canvas with a small margin. An empty decorative heading cartouche at the top, a large completely blank writing area, a wide blank right-hand margin, and empty circles at the bottom where seals will go.

| ✓ | ID | Tag | Size | Paper & border (append to `{DOC}`) |
|---|---|---|---|---|
| [ ] | `doc-loan-deed` | P1 | 640×880 | Cream handmade paper; a narrow gold-and-lapis floral border; two seal circles. |
| [ ] | `doc-loan-deed_samad` | P1 | 640×880 | Haj Samad's luxury paper: ivory paper flecked with gold, a turquoise-and-gold arabesque border, faintly perfumed-looking sheen; two seal circles. |
| [ ] | `doc-sale-deed` | P1 | 640×880 | Buff paper; a simple vermilion double-line border with corner rosettes; two seal circles. |
| [ ] | `doc-exchange-deed` | P1 | 640×880 | Pale ochre paper; a border of tiny alternating wheat and barley ears in green and gold; two seal circles. |
| [ ] | `doc-receipt` | P1 | 480×360 | A small torn-off slip of plain cream paper; a thin single-line border; one seal circle. Landscape. |
| [ ] | `doc-letter` | P1 | 560×720 | A folded letter, opened, with crease lines; plain off-white paper; no border; a broken wax seal at the top fold. |
| [ ] | `doc-lottery-ticket` | P1 · `REVIEW-FIQH` | 360×200 | A small, cheap, grubby paper slip with a crude printed-looking border of stars and a blank numbered-box area. No dice or cards depicted. Landscape. |
| [ ] | `doc-race-notice` | P1 · `REVIEW-FIQH` | 560×720 | A notice for a horse-race prize: a border of tiny galloping horses and an archer in gold and malachite; one seal circle. |
| [ ] | `doc-decree-qadi` | P1 | 640×880 | A new rulebook page / decree from the qadi: fine cream paper, a restrained dark-green and gold border, one seal circle. |
| [ ] | `doc-decree-palace` | P1 | 640×880 | A palace decree: thick ivory paper, a lavish vermilion, gold and lapis illuminated border with a lion-and-sun headpiece, one large seal circle, a red ribbon. |
| [ ] | `doc-citation-slip` | SLICE | 480×640 | The supervisor's citation: harsh grey-white paper with a stark black single border and a vermilion corner flag; one seal circle. |
| [ ] | `doc-wage-slip` | SLICE | 480×640 | A wage note: modest cream paper with a thin lapis border and a small coin rosette at the top; one seal circle. |
| [ ] | `doc-salam-deed` | ALPHA | 640×880 | Forward sale: pale green-tinted paper; a border of sprouting wheat turning to ripe ears (spring to harvest); two seal circles. |
| [ ] | `doc-sarf-note` | ALPHA | 560×720 | Currency exchange: cream paper; a border of alternating small gold and silver discs; two seal circles. |
| [ ] | `doc-partnership-deed` | ALPHA | 640×880 | Mudaraba: buff paper; a border of a tiny camel caravan walking round the edge; two seal circles. |
| [ ] | `doc-lease-deed` | ALPHA | 640×880 | Ijara: cream paper; a border of tiny arched shopfronts; two seal circles. |
| [ ] | `doc-home-ledger` | SLICE | 1100×800 | The evening household ledger: warm cream paper, landscape, ruled into blank columns (income, expenses, family) with thin rose-madder lines; a small oil-lamp ornament in the top cartouche. The khums column is laid out by Phaser. |

---

## 8. Goods

Objects visitors put on the desk. Small "heap" sprites sit in a scale pan.

| ✓ | ID | Tag | Size | Prompt (after `{STYLE} {SPRITE}`) |
|---|---|---|---|---|
| [ ] | `goods-sack_rice` | P1 | 220×260 | An open burlap sack of white long-grain rice, the top rolled down, seen from slightly above. |
| [ ] | `goods-sack_wheat` | P1 | 220×260 | An open burlap sack of golden wheat grain, rolled top, a small wooden scoop resting in it. |
| [ ] | `goods-sack_barley` | P1 | 220×260 | An open, coarser burlap sack of pale tan barley grain, rolled top. Visibly different weave from the wheat sack. |
| [ ] | `goods-heap_rice` | P1 | 180×80 | A small low mound of white rice grains (to sit inside a scale pan). |
| [ ] | `goods-heap_wheat` | P1 | 180×80 | A small low mound of golden wheat grains. |
| [ ] | `goods-heap_barley` | P1 | 180×80 | A small low mound of pale tan, plumper barley grains. |
| [ ] | `goods-jar_saffron-ghanbar` | P1 | 180×240 | Mash Ghanbar's absurdly oversized glazed clay jar with a cloth-tied lid and a saffron-yellow ribbon, a little chipped. |
| [ ] | `goods-saffron_genuine` | P1 | 160×100 | A small pinch of genuine saffron threads: deep crimson trumpet-shaped threads with orange-yellow tips. |
| [ ] | `goods-saffron_foreign` | P1 | 160×100 | Genuine saffron from another region that *looks* wrong: shorter, darker, slightly curly, duller threads with no orange tips. |
| [ ] | `goods-saffron_dyed` | P1 | 160×100 | Fake dyed saffron: too uniformly bright red, thick, straight, waxy-looking threads with no taper. |
| [ ] | `goods-safflower` | P1 | 160×100 | Safflower posing as saffron: fluffy orange-yellow florets, clearly a different shape from threads. |
| [ ] | `goods-pail_milk` | P1 | 180×220 | Robab's small dented copper milk pail with a rope handle, full of white milk. |
| [ ] | `goods-jar_ghee` | P1 | 160×180 | A squat earthenware jar of golden ghee, the lid tied with string. |
| [ ] | `goods-basket_eggs` | P1 | 220×160 | A shallow woven basket of brown and cream eggs on straw. |
| [ ] | `goods-bolt_cloth` | P1 | 260×140 | A rolled bolt of plain indigo cotton cloth lying horizontally. |
| [ ] | `goods-bolt_silk` | P1 | 260×140 | A rolled bolt of shimmering patterned silk in rose and gold, lying horizontally. |
| [ ] | `goods-cage_pigeons` | P1 · `REVIEW-FIQH` | 240×240 | A domed wicker cage holding two racing pigeons, one white, one grey-barred. |
| [ ] | `goods-prize_race` | P1 · `REVIEW-FIQH` | 200×160 | A horse-race prize: a folded embroidered saddle cloth and a small silver cup. |
| [ ] | `goods-tea-glass` | P1 | 80×120 | A small curved tea glass of amber tea on a gilt saucer, with a sugar cube (Haj Samad's offering). |
| [ ] | `goods-key_shop` | P1 | 140×80 | A large iron shop key on a leather loop. |

---

## 9. Characters — booth portraits

Format for every booth portrait: **384×512 · T** · `{PORTRAIT}`. Path: `assets/characters/<id>.png`.

Workflow per character: generate `<name>_neutral` (base) → generate each expression with `{EDIT}` → generate a `_blink` for every expression with `{BLINK}`. The blink is a full image Phaser swaps in for ~120 ms.

### 9.1 Named characters

#### Haj Samad — moneylender · P1
- **From GDD:** charming, generous with tea, never raises his voice; friends in the palace; every visit brings a cleverer contract.
- **Invented:** mid-50s, comfortably portly, neatly trimmed salt-and-pepper beard, warm crinkled eyes, soft hands. Signature colour **turquoise**: a deep turquoise silk robe (qaba) with gold trim over a cream under-robe, a cream-and-gold striped turban (not a cleric's turban), a large turquoise ring, amber prayer beads looped over one hand.
- **Base prompt:** {STYLE} {PORTRAIT} Haj Samad, a moneylender: [paste Invented line]. Expression: a gracious, welcoming half-smile.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `haj-samad_neutral` | (base) |
| [ ] | [ ] | `haj-samad_smiling` | a broad, warm, generous smile, eyes crinkled, one hand lifted slightly in a giving gesture |
| [ ] | [ ] | `haj-samad_cold-smile` | the same smile but the eyes are cold and unblinking; a tiny tightness at the mouth |
| [ ] | [ ] | `haj-samad_displeased` | the smile gone, lips pressed thin, eyebrows slightly raised, fingers stilled on the prayer beads |

#### Mash Ghanbar — saffron seller (comic) · P1
- **From GDD:** recurring comic; tries a more absurd trick every visit, until Day 12 when he's honest.
- **Invented:** early 40s, wiry and quick, an enormous drooping moustache, bushy eyebrows, a sunburnt face, a gap-toothed grin. Signature colour **saffron yellow**: a patched saffron-yellow sash over a faded brown robe, a small felt cap pushed back, a sprig of dried flowers tucked behind one ear.
- **Base prompt:** {STYLE} {PORTRAIT} Mash Ghanbar, a saffron seller: [Invented]. Expression: an eager, hopeful grin.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `mash-ghanbar_neutral` | (base: hopeful grin) |
| [ ] | [ ] | `mash-ghanbar_caught` | caught red-handed: eyes wide, grin frozen and sliding off his face, one hand raised to his chest |
| [ ] | [ ] | `mash-ghanbar_indignant` | theatrically offended: chin up, eyebrows high, hand flat on his heart |
| [ ] | [ ] | `mash-ghanbar_earnest` | (Day 12) a sincere, nervous, hopeful look with no grin, hands open and empty on the counter |

#### Robab — widow, milk seller · P1
- **From GDD:** a widow who waters her milk to feed her children; the game's hardest mercy decisions.
- **Invented:** early 30s, thin, a tired but proud face, faint lines under the eyes, work-roughened hands. Signature colour **faded indigo**: a faded indigo chador worn over the head and shoulders, face fully visible, a plain white under-scarf at the brow.
- **Base prompt:** {STYLE} {PORTRAIT} Robab, a poor widow who sells milk: [Invented]. Dignified, never pitiable. Expression: weary composure.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `robab_neutral` | (base: weary composure) |
| [ ] | [ ] | `robab_pleading` | eyebrows drawn up, lips parted as if to plead, hands clasped together |
| [ ] | [ ] | `robab_ashamed` | eyes lowered, head slightly bowed, chador pulled a little closer |
| [ ] | [ ] | `robab_grateful` | a small, surprised, relieved smile, eyes bright with held-back tears |

#### Kazem — brother-in-law, potter · P1
- **From GDD:** a potter drowning in debt; needs Haj Samad's money in Act II; asks Yusuf to seal the deed.
- **Invented:** early 30s, stocky and broad-shouldered, a cropped dark beard, clay dried on his forearms and under his nails, a worried crease between his brows. Signature colour **terracotta**: a terracotta-red work smock with rolled sleeves, a simple brown cap.
- **Base prompt:** {STYLE} {PORTRAIT} Kazem, a potter: [Invented]. Expression: anxious, forcing a smile for family.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `kazem_neutral` | (base: anxious forced smile) |
| [ ] | [ ] | `kazem_pleading` | leaning in, hands spread open, eyes begging |
| [ ] | [ ] | `kazem_ashamed` | looking away to the side, jaw tight, one hand rubbing the back of his neck |
| [ ] | [ ] | `kazem_relieved` | shoulders dropped, a tired, genuine smile, eyes closed halfway |

#### Ostad Hamid — old coppersmith · P1
- **From GDD:** honest and gruff; quietly runs a qard al-hasan fund; becomes a mentor if trusted.
- **Invented:** mid-60s, broad and barrel-chested, a bushy white beard, a bald head under a small round felt cap, burn scars on his thick forearms. Signature colour **burnished copper**: a heavy leather apron over a rust-orange shirt, a small hammer tucked in his belt.
- **Base prompt:** {STYLE} {PORTRAIT} Ostad Hamid, an old coppersmith: [Invented]. Expression: gruff and watchful.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `ostad-hamid_neutral` | (base: gruff, watchful) |
| [ ] | [ ] | `ostad-hamid_approving` | a small rare smile hidden in the beard, one eyebrow raised in approval |
| [ ] | [ ] | `ostad-hamid_disappointed` | a heavy frown, arms folded on the counter, eyes looking down at the viewer |

#### Sheikh Morteza — the qadi · P1
- **From GDD:** patient and slow; his rulings cost daylight but never mislead. Written with dignity.
- **Invented:** early 60s, slim, a neat white beard, calm deep-set eyes, small round spectacles (period-accurate imported lenses). Signature colours **ivory and charcoal**: a white turban, a charcoal-grey aba cloak over an ivory robe, a lacquered pen case (qalamdan) in his hands. No sacred text visible.
- **Base prompt:** {STYLE} {PORTRAIT} Sheikh Morteza, a respected judge: [Invented]. Dignified and kind. Expression: patient attention.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `sheikh-morteza_neutral` | (base: patient attention) |
| [ ] | [ ] | `sheikh-morteza_considering` | eyes lowered in thought, one finger touching the pen case |
| [ ] | [ ] | `sheikh-morteza_stern` | a grave, firm look straight at the viewer, mouth set |

#### Ali — Yusuf's apprentice · P1
- **From GDD:** the diegetic hint system; whispers suggestions on easier difficulty settings.
- **Invented:** about 14, skinny, big ears, a quick bright face, ink-stained fingers. Signature colour **sky blue**: a sky-blue tunic with a rope belt, a small felt skullcap.
- **Base prompt:** {STYLE} {PORTRAIT} Ali, a young apprentice: [Invented]. Expression: eager and alert.
- **Note:** Ali also appears as a small figure at the left edge of the desk. The same portraits are mirrored and cropped in code.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `ali_neutral` | (base: eager) |
| [ ] | [ ] | `ali_whispering` | leaning sideways, one hand cupped beside his mouth, eyes darting toward something on the desk |
| [ ] | [ ] | `ali_worried` | biting his lip, eyebrows up, shoulders hunched |

#### Mirza Jalal — governor's steward · ALPHA
- **From GDD:** the power behind the grain ring; polite until he isn't.
- **Invented:** mid-40s, tall and lean, immaculate, a clipped black beard and thin moustache, hooded eyes. Signature colour **crimson**: a crimson-and-black brocade robe, a tall brocade turban with a jewelled aigrette (court rank), a gold seal ring, a jewelled dagger hilt in his sash.
- **Base prompt:** {STYLE} {PORTRAIT} Mirza Jalal, the governor's steward: [Invented]. Expression: courteous and composed.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `mirza-jalal_neutral` | (base: courteous) |
| [ ] | [ ] | `mirza-jalal_menacing` | the same courtesy, but chin lowered and eyes hard and level, a faint smile with no warmth |
| [ ] | [ ] | `mirza-jalal_angry` | nostrils flared, jaw set, one hand on the dagger hilt |

#### Mirza Hasan — the vanished muhtasib · ALPHA
- **From GDD:** present only through his notebook until the end.
- **Invented:** mid-50s, gaunt, a grey beard grown wild, sunken eyes, a once-fine olive robe now frayed and dusty, ink-stained fingers.
- **Base prompt:** {STYLE} {PORTRAIT} Mirza Hasan, a former market inspector who has been in hiding: [Invented]. Expression: haunted exhaustion.

| ✓ base | ✓ blink | ID | `{EDIT}` instruction |
|---|---|---|---|
| [ ] | [ ] | `mirza-hasan_neutral` | (base: haunted) |
| [ ] | [ ] | `mirza-hasan_relieved` | a faint, cracked smile of relief, eyes wet |

### 9.2 One-off visitors (Appendix A)

One portrait each (plus blink), **384×512 · T** · `{PORTRAIT}`. All P1.

| ✓ | ✓ blink | ID | From GDD | Invented description for the prompt |
|---|---|---|---|---|
| [ ] | [ ] | `old-grocer` | Day 1 tutorial: the friendly old grocer who walks Yusuf through the scale (§11.1) | Late 70s, small and stooped, a long thin white beard, laughing eyes, a faded green robe, a cloth bundle of dried apricots. Kindly, teacherly smile. |
| [ ] | [ ] | `abbas-grocer` | Case 1-3, hollow stone; "on my father's grave" | Mid-40s, plump, round face, short black beard, brown felt cap, ochre robe; a too-broad, sweaty smile. |
| [ ] | [ ] | `naser-tailor` | Case 3-4, young tailor borrowing from Haj Samad | Early 20s, slight, earnest, wispy new beard, a neat but cheap blue coat, a tape of cord and needles pinned to his collar; hopeful and nervous. |
| [ ] | [ ] | `fatemeh-weaver` | Case 4-2, carpet weaver repaying with thanks | Late 30s, strong-featured, a calm proud face, a madder-red headscarf with a dark green chador over it, face visible, blue-dyed fingertips from wool; a sincere grateful smile. |
| [ ] | [ ] | `farmer-wheat` | Case 5-3, first of two farmers | Late 40s, tall and lanky, deeply sunburnt, a grey stubbly beard, a straw-coloured robe, a wheat stalk behind one ear; confident. |
| [ ] | [ ] | `farmer-barley` | Case 5-3, second farmer | Early 50s, short and round, a big black beard, a coarse brown wool coat, a sheepskin hat; jovial. |
| [ ] | [ ] | `samad-servant` | Case 7-2, Haj Samad's servant who buys back the cloth | Late 20s, smooth-faced, carefully blank expression, a turquoise livery sash matching Haj Samad's colour, hands folded. |

### 9.3 Archetypes (reusable pool)

One portrait each (plus blink), **384×512 · T** · `{PORTRAIT}`. All P1. Case authors assign them to unnamed visitors; the grain-ring dealers reuse #4 and #6.

| ✓ | ✓ blink | # | ID | Description for the prompt |
|---|---|---|---|---|
| [ ] | [ ] | 1 | `arch-spice-seller` | Elderly man, late 60s, lean, a short white beard, a saffron-stained orange robe, a small brass spice scoop in hand; shrewd. |
| [ ] | [ ] | 2 | `arch-porter` | Young man (hammal), about 20, muscular, a sweat-darkened grey shirt, a rope and a padded leather back-harness over his shoulders; cheerful. |
| [ ] | [ ] | 3 | `arch-farmer` | Man in his 40s, weathered and sunburnt, a dusty brown robe, a felt skullcap, calloused hands; wary of town. |
| [ ] | [ ] | 4 | `arch-wealthy-merchant` | Man in his 50s, heavy-set, a long dyed-black beard, a rich green brocade robe with fur trim, a large turban; self-satisfied. |
| [ ] | [ ] | 5 | `arch-moneychanger` | Man (sarraf) in his 40s, thin, sharp-eyed, a small pointed beard, a dark purple robe, a tiny folding balance hanging from his belt; calculating. |
| [ ] | [ ] | 6 | `arch-cloth-dealer` | Man in his 30s, plump, smooth-shaven except a moustache, a neat striped robe in rose and grey, a measuring rod over one shoulder; smooth-talking. |
| [ ] | [ ] | 7 | `arch-caravan-driver` | Man (sarban) in his 40s, rugged, a weather-cracked face, a dusty indigo turban wrapped round the chin, a camel bell on a cord; tired from the road. |
| [ ] | [ ] | 8 | `arch-baker` | Man in his 30s, round-faced, red-cheeked, a flour-dusted white apron and sleeves, a loaf of sangak flatbread under one arm; harried. |
| [ ] | [ ] | 9 | `arch-armenian-merchant` | Armenian merchant from New Julfa, man in his 40s, a dark curled beard, a tall black lambskin hat, a long dark-red coat with silver buttons, a small cross pendant; polished and worldly. |
| [ ] | [ ] | 10 | `arch-palace-courier` | Young man in his 20s, a palace courier, a crimson sash and tunic (palace colour), a leather document case on a strap; impatient and haughty. |
| [ ] | [ ] | 11 | `arch-errand-boy` | Boy about 12, scrawny, barefoot-looking, a too-big hand-me-down coat, a wooden token in his fist; cheeky. |
| [ ] | [ ] | 12 | `arch-dervish` | Man in his 50s, a wandering dervish, a long untamed beard, a patchwork cloak, a tall felt cap, a carved begging bowl (kashkul) on a chain; serene. |
| [ ] | [ ] | 13 | `arch-herb-seller` | Elderly woman, about 70, a deeply lined face, a white headscarf under a dark brown chador, face visible, a bundle of dried herbs; sharp-tongued. |
| [ ] | [ ] | 14 | `arch-young-mother` | Woman in her 20s, a buyer, a soft rose chador, face visible, a sleeping baby wrapped against her shoulder; anxious. |
| [ ] | [ ] | 15 | `arch-craftswoman` | Woman in her 40s, a weaver or embroiderer, a practical green headscarf under a grey chador, face visible, a skein of dyed wool; businesslike. |
| [ ] | [ ] | 16 | `arch-wealthy-lady` | Woman in her 40s, wealthy, a fine white chador with a gold-embroidered edge, face visible, pearl earrings, a covered silver basket; poised. |
| [ ] | [ ] | 17 | `arch-egg-seller` | Village woman in her 30s, a sunburnt cheerful face, a bright patterned village headscarf and a plain dark chador, face visible, a hen tucked under one arm; talkative. |
| [ ] | [ ] | 18 | `arch-indian-trader` | Indian spice trader in his 40s, a neat beard, a white jama coat with a patka sash, a small turban in Mughal style, a sandalwood box; courteous. |

---

## 10. Characters — family and Yusuf (home & scenes)

Format: `{FIGURE}`, full length. Path `assets/characters/`. SLICE. Variants are `{EDIT}`s of each `_content` base. No blinks needed at these sizes.

### [ ] `yusuf-sheet` — SLICE (not shipped)
- **File:** `art-src/yusuf-sheet.png` · 1536×1024 · —
- **Use:** The consistency reference for every scene where Yusuf appears (home, title, endings). He is **never shown at the booth** (decision Q15).
- **From GDD:** a former scribe; careful, poor, untested.
- **Invented:** early 30s, slender, a neat short beard, kind tired eyes, ink-stained fingers, a plain dark green qaba, a simple tan cotton turban (not clerical), a reed-pen case at his belt.
- **Prompt:** {STYLE} A character reference sheet on a plain cream background: the same man shown three times — front view, three-quarter view, and seated cross-legged writing — full length: [Invented]. Consistent face and clothing in all three.

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `yusuf_home` | 320×560 | {STYLE} {FIGURE} Yusuf (attach `yusuf-sheet`), seated cross-legged on a floor cushion, back slightly bent, counting coins into his palm, thoughtful. |

**Soraya — wife.** From GDD: runs the household; her notes in the ledger are the family's voice. Invented: late 20s, warm and sharp-eyed, a rose-madder headscarf, a simple long dress with sleeves rolled to the elbows, a ring of keys at her waist.

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `soraya_content` | 320×560 | {STYLE} {FIGURE} Soraya: [Invented]. Seated on a floor cushion, mending a small garment, a calm soft smile. |
| [ ] | `soraya_worried` | 320×560 | {EDIT} The mending lowered into her lap, she looks up and off to one side, brow creased. |
| [ ] | `soraya_determined` | 320×560 | {EDIT} Sitting upright, hands firmly on her knees, a resolute set to her mouth. |

**Golnar — daughter, 8.** From GDD: loves school; asks innocent questions that land hard. Invented: a round face, two dark braids under a small bright pomegranate-red scarf, a short padded jacket, holding a small writing slate (maktab).

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `golnar_content` | 240×400 | {STYLE} {FIGURE} Golnar, 8: [Invented]. Kneeling, hugging her slate, bright and happy. |
| [ ] | `golnar_curious` | 240×400 | {EDIT} Head tilted, looking up with a serious questioning frown, one finger at her lip. |
| [ ] | `golnar_cold` | 240×400 | {EDIT} Hunched, wrapped in a too-thin blanket over her jacket, shivering, eyes sad. |

**Bibi Khanom — mother.** From GDD: falls ill in Act I; medicine is the first real financial pressure. Invented: mid-70s, small and frail, a deeply wrinkled kind face, a white headscarf, a dark quilted vest, a drop spindle in her hands.

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `bibi-khanom_content` | 300×480 | {STYLE} {FIGURE} Bibi Khanom: [Invented]. Seated against a bolster, spinning wool, a gentle smile. |
| [ ] | `bibi-khanom_worried` | 300×480 | {EDIT} The spindle still, she peers forward anxiously, lips moving. |
| [ ] | `bibi-khanom_sick-bed` | 560×300 | {STYLE} {FIGURE} Bibi Khanom lying under a patched quilt on a floor mattress (landscape), head on a bolster, eyes half-closed, pale, a cup of medicine by her pillow. Same face and headscarf as `bibi-khanom_content` (attach it). |

### Family status icons — SLICE

Painted like miniature marginalia. Each state pair differs in **shape** as well as colour. **96×96 · T** · `{SPRITE}`. Path `assets/ui/`.

| ✓ | ID | Prompt (after `{STYLE} {SPRITE}`) |
|---|---|---|
| [ ] | `icon-bread_ok` | A whole round flatbread loaf, golden. |
| [ ] | `icon-bread_low` | A few broken crusts and crumbs of flatbread. |
| [ ] | `icon-warmth_ok` | A bundle of firewood beside a small bright flame. |
| [ ] | `icon-warmth_low` | A single thin stick and a wisp of cold grey smoke, no flame. |
| [ ] | `icon-health_ok` | A full small glass medicine bottle with a cork, beside a sprig of green herb. |
| [ ] | `icon-health_low` | An empty small glass medicine bottle tipped on its side, the cork beside it. |

---

## 11. Morning — the Crier

### [ ] `bg-crier-square` — SLICE
- **File:** `assets/scenes/bg-crier-square.png` · 1920×1080 · —
- **Use:** The morning scene. The Jarchi stands centre-left; the news text is set by Phaser on the right.
- **Prompt:** {STYLE} {SCENE} A morning square in front of the monumental tiled Qeysarieh gate of a Persian bazaar: a high pointed arch with lapis and turquoise tile panels and painted hunting scenes, a stone platform on the left where a town crier would stand, a fountain, pigeons, plane trees in autumn gold, a clear early sky. Leave the right 40% calm and simple (a pale wall and sky) for text. No people.

### [ ] `crier-overlay_winter` — ALPHA
- **File:** `assets/scenes/crier-overlay_winter.png` · 1920×1080 · T
- **Prompt:** {STYLE} {SPRITE} A transparent overlay matching the Qeysarieh square: snow on the gate's ledges and the fountain rim, bare branches drawn over the plane trees, a frozen fountain basin, a grey wintry wash across the sky area. Everything else transparent.

### [ ] `crowd-crier_autumn` — SLICE
- **File:** `assets/scenes/crowd-crier_autumn.png` · 1920×360 · T
- **Use:** A crowd strip along the bottom of the square, listening to the crier.
- **Prompt:** {STYLE} {SPRITE} A dense, overlapping frieze of townspeople seen from behind and in three-quarter view, gathered and listening, filling the full width: men in turbans and caps, women in chadors, children on shoulders, a porter, a baker. Bottom edge cut off by the canvas.

### [ ] `crowd-crier_winter` — ALPHA
- **File:** `assets/scenes/crowd-crier_winter.png` · 1920×360 · T
- **Prompt:** {EDIT} Use `crowd-crier_autumn` as the base. The same crowd now wrapped in heavy wool cloaks and shawls, thinner and hunched, several holding empty bread cloths.

### The Jarchi — town crier · SLICE

- **From GDD:** the comic narrator of consequences; loves exaggeration; never lies.
- **Invented:** early 50s, barrel-chested, booming, red-cheeked, a huge black moustache. Signature: **green-and-orange striped robe**, a small kettle drum (naqqara) on a strap at his hip, a tall staff with ribbons.
- Format: `{FIGURE}` full length, **560×900 · T**. Path `assets/characters/`.

| ✓ | ID | Prompt |
|---|---|---|
| [ ] | `jarchi_proclaiming` | {STYLE} {FIGURE} The Jarchi: [Invented]. Standing tall, one arm flung up, mouth wide open in a proclamation, staff planted. (Base.) |
| [ ] | `jarchi_gossiping` | {EDIT} Leaning forward conspiratorially, one hand cupped beside his mouth, eyebrows waggling. |
| [ ] | `jarchi_shocked` | {EDIT} Both hands on his cheeks, eyes and mouth round with exaggerated shock. |
| [ ] | `jarchi_laughing` | {EDIT} Head thrown back laughing, one hand slapping the drum. |

### Coffeehouse gossip (Act II+) — ALPHA

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `bg-coffeehouse` | 1920×1080 · — | {STYLE} {SCENE} The interior of a Safavid coffeehouse (qahveh-khaneh): carpeted raised platforms, bolsters, brass samovar-like urns, hanging lamps, a painted narrative mural on the back wall (an abstract battle of riders, no faces readable), a window to the bazaar. Leave the right 40% calm for text. No people. |
| [ ] | `gossip_a` | 400×520 · T | {STYLE} {FIGURE} A seated, cross-legged middle-aged man with a long pipe and a cup of coffee, leaning toward someone off-canvas to share a rumour, eyes sly. |
| [ ] | `gossip_b` | 400×520 · T | {STYLE} {FIGURE} A seated, cross-legged old man with a white beard and a black cap, holding a coffee cup, listening with a scandalised expression. |

---

## 12. Noon break — SLICE

The booth with `booth-shutter-overlay` drawn, plus these:

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `prop-noon-meal` | 520×300 · T | {STYLE} {SPRITE} A simple midday meal on a cloth, seen from above: a folded sangak flatbread, a wedge of white cheese, a bunch of fresh herbs, a few walnuts, two small tea glasses. |
| [ ] | `ali_seated` | 320×440 · T | {STYLE} {FIGURE} Ali the apprentice (attach `ali_neutral`), sitting on a low stool eating bread, cheeks full, mid-gossip with a hand raised. |

---

## 13. Evening — Home

Painted rooms, one per act. The ledger (`doc-home-ledger`) lies over the right half, so keep the left 55% for the family.

| ✓ | ID | Tag | Size | Prompt |
|---|---|---|---|---|
| [ ] | `bg-home_act1` | SLICE | 1920×1080 · — | {STYLE} {SCENE} The single main room of a modest Persian home at evening in autumn: whitewashed walls with a niche holding a few dishes, a worn red carpet, floor cushions and a bolster, a lit clay oil lamp casting a warm pool of light, a small wooden window showing a dusky sky, a water jug. Poor but clean and loved. The right 45% is simple wall and carpet (the ledger covers it). No people. |
| [ ] | `bg-home_act2` | ALPHA | 1920×1080 · — | {EDIT} Use `bg-home_act1` as the base. Later in autumn: the lamp burns lower and dimmer, a blanket hangs over the window, one niche dish is gone, the light is cooler. |
| [ ] | `bg-home_act3` | ALPHA | 1920×1080 · — | {EDIT} Use `bg-home_act1` as the base. Winter: a korsi (a low table over a charcoal brazier, covered with a large quilt) now stands in the centre-left with cushions round it, frost on the window, breath-cold blue light, only a small glow from under the quilt. |
| [ ] | `bg-home-doorway` | ALPHA | 1920×1080 · — | {STYLE} {SCENE} Night, seen from inside a modest home looking out through its open wooden front door into a narrow lane, lit by a hanging lantern; the doorway is centred and large enough for a half-length visitor portrait to stand in. Used when people come to ask for qard al-hasan loans. No people. |

---

## 14. Warehouse inspections

`REVISE`: the warrant puzzle isn't designed yet (GDD §5.1), so these are puzzle-agnostic parts. Revisit once the puzzle is designed.

| ✓ | ID | Tag | Size | Prompt |
|---|---|---|---|---|
| [ ] | `bg-warehouse_grain` | P1 | 1920×1080 · — | {STYLE} {SCENE} The interior of a vaulted brick grain storehouse lit by a single high grille: towering stacks of full grain sacks to the ceiling, a narrow aisle, a ladder, spilled wheat on the floor, a sense of hoarded abundance. Case 9-2. |
| [ ] | `bg-warehouse_silk` | P1 | 1920×1080 · — | {STYLE} {SCENE} The interior of a merchant's storehouse full of silk: shelves to the ceiling stacked with colourful rolled bolts, a cedar chest, a hanging lamp. Rich, harmless luxury. Case 9-2. |
| [ ] | `bg-warehouse_storehouse` | ALPHA | 1920×1080 · — | {STYLE} {SCENE} A large mixed-goods storehouse: sacks, jars of oil, crates of dried fruit, carpets rolled against a wall, a wooden screen at the back. Act III. |
| [ ] | `bg-warehouse_storehouse-hidden` | ALPHA | 1920×1080 · — | {EDIT} Use `bg-warehouse_storehouse` as the base. The wooden screen at the back is pulled aside, revealing a hidden second room packed with grain sacks. |
| [ ] | `wh-sack_full` | P1 | 200×240 · T | {STYLE} {SPRITE} A single full, tied burlap grain sack standing upright. |
| [ ] | `wh-sack_stack` | P1 | 420×420 · T | {STYLE} {SPRITE} A neat pyramid stack of nine full, tied burlap grain sacks. |
| [ ] | `wh-oil-jar` | ALPHA | 180×260 · T | {STYLE} {SPRITE} A tall sealed earthenware oil jar with a rope-wrapped neck. |
| [ ] | `wh-fruit-crate` | ALPHA | 240×180 · T | {STYLE} {SPRITE} A wooden crate full of dried dates and raisins. |
| [ ] | `wh-ledger-shelf` | ALPHA | 360×420 · T | {STYLE} {SPRITE} A small wall shelf holding stacked account books and rolled papers, one book sticking out. |

---

## 15. Mirza Hasan's notebook — evidence board · ALPHA

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `bg-evidence-board` | 1920×1080 · — | {STYLE} {SCENE} Seen from above: a large sheet of coarse, stained, yellowed paper spread across a dark wooden desk, its edges curling, with faint creases, ink spots and a dry plane leaf. Mostly empty, for pinning notes. |
| [ ] | `evidence-note` | 300×220 · T | {STYLE} {SPRITE} A small torn scrap of yellowed paper, blank, slightly curled at one corner. |
| [ ] | `evidence-pin` | 48×48 · T | {STYLE} {SPRITE} A small brass pin with a round head, seen from above. |
| [ ] | `evidence-portrait-frame` | 240×300 · T | {STYLE} {SPRITE} A small oval frame of inked double lines on a paper scrap, the centre transparent, for a cropped character portrait. |

---

## 16. Codex (in-game encyclopedia) · ALPHA

### [ ] `codex-page-frame` — ALPHA
- **File:** `assets/codex/codex-page-frame.png` · 1200×800 · T
- **Use:** The page frame for every entry. Text and the vignette are placed inside by Phaser.
- **Prompt:** {STYLE} {SPRITE} A manuscript double-page frame: a rich illuminated (tazhib) border of gold, lapis and vermilion around two blank cream pages, an empty heading cartouche at the top of each page, plain blank interiors.

### Rule vignettes

One per ruling in the GDD §13.1 register. **1024×1024 · T**, with an arched miniature-style frame painted in. Path `assets/codex/`. Prompt: `{STYLE} {SPRITE} A small miniature vignette inside a painted pointed-arch frame with a thin gold rule, transparent outside the arch: {Scene}.`

| ✓ | ID | Ruling | Scene |
|---|---|---|---|
| [ ] | `codex-r01` | Short-weighting | A merchant secretly pressing his thumb on his own scale pan while a customer watches the other pan. |
| [ ] | `codex-r02` | Adulteration | A milk seller tipping water from a jug into a milk pail, glancing over her shoulder. |
| [ ] | `codex-r03` | Loan riba | A smiling lender takes a borrower's shop key along with the repaid coins; the borrower looks back at his shop. |
| [ ] | `codex-r04` | A gift on repayment | A borrower handing back coins and freely adding a small extra coin with a smile; the lender is surprised and touched. |
| [ ] | `codex-r05` | Exchange riba | A scale with a small heap of wheat on one pan and a larger heap of barley on the other, two farmers shaking hands over it. |
| [ ] | `codex-r06` | The lawful alternative | Two panels: a farmer sells wheat for coins; then the same farmer uses the coins to buy barley. |
| [ ] | `codex-r07` · `REVIEW-FIQH` | Prize contests | A rider receiving an embroidered prize cloth at the finish of a horse race; an archer at a target behind. No spectators exchanging money. |
| [ ] | `codex-r08` | Sale with buyback | A bolt of cloth passing in a circle between two men, with coins going one way and fewer coins coming back. |
| [ ] | `codex-r09` | Hoarding | A split scene: a warehouse bursting with grain sacks on the left; a long queue of hungry people at an empty bakery on the right. |
| [ ] | `codex-r10` | Forward sale | A farmer in a green spring field receiving full payment; the same farmer at harvest delivering sacks of grain. |
| [ ] | `codex-r11` | Currency exchange | Gold and silver coins passing hand to hand across a moneychanger's cloth at the same moment. |
| [ ] | `codex-r12` | Mudaraba | An investor and a caravan leader clasping hands, a camel caravan setting out behind them. |
| [ ] | `codex-r13` | Khums | One coin of five set apart, then turning into warm coats being handed to children in the snow. |
| [ ] | `codex-r14` | Returning a bribe | A hand pushing a velvet pouch back across a desk toward a surprised giver. |

---

## 17. Act title cards

Each card is a 1920×1080 painted scene. The act name and the Hafez epigraph are set by Phaser in the central lower band, so keep that band calm.

| ✓ | ID | Tag | Prompt |
|---|---|---|---|
| [ ] | `bg-act1_the-scale` | SLICE | {STYLE} {SCENE} A brass balance scale standing alone, in perfect balance, in a shaft of golden autumn light under a bazaar dome, plane leaves drifting. The lower-centre band is calm, dark and empty. |
| [ ] | `bg-act2_the-ledger` | ALPHA | {STYLE} {SCENE} An open account book on a desk at dusk, a camel caravan visible through a window behind, coins and a reed pen beside the book. The lower-centre band is calm and empty. |
| [ ] | `bg-act3_winter` | ALPHA | {STYLE} {SCENE} The bazaar domes and minarets of a Persian city under falling snow at grey dawn, thin blue-grey light, a line of people waiting outside a bakery. The lower-centre band is calm and empty. |

---

## 18. Endings · ALPHA

1920×1080 · — · `{STYLE} {SCENE}`, with Yusuf as a small figure where he appears (attach `yusuf-sheet`). The epilogue text is set by Phaser. Path `assets/endings/`.

| ✓ | ID | Ending | Scene |
|---|---|---|---|
| [ ] | `ending-1_bazaar-remembers` | The Bazaar Remembers | The whole covered bazaar with every shutter closed in protest, merchants standing shoulder to shoulder in the corridor; Yusuf being escorted back to his booth; warm light breaking through the skylight onto snow. |
| [ ] | `ending-2_iron-scale` | The Iron Scale | Yusuf seated rigidly at his booth, upright; merchants in the corridor bowing respectfully but keeping their distance; orderly, cold light. |
| [ ] | `ending-3_bread-and-silence` | Bread and Silence | Yusuf alone at his empty booth at dusk; outside, grain carts with palace guards roll past toward a full warehouse while a bakery queue stretches into the snow. |
| [ ] | `ending-4_muhtasib-of-the-poems` | The Muhtasib of the Poems | Yusuf in a rich new robe at a feast, plates heaped, a full purse at his belt; through the window, starving people in the snow. |
| [ ] | `ending-5_empty-table` | The Empty Table | The home room in winter, the korsi with one cushion empty and a folded quilt; the family gathered quietly; a single lamp. Restrained, never graphic. |
| [ ] | `ending-6_dismissed` | Dismissed | Yusuf walking away from the booth carrying a small bundle, the booth's shutters being nailed shut behind him, a palace courier watching. |
| [ ] | `ending-7_the-guild` | The Guild (secret) | Yusuf seated among the grain merchants with Haj Samad and Mirza Jalal in a lamplit storehouse, raising a tea glass in a toast; grain sacks looming around them; his face half in shadow. |

---

## 19. Title & menus · ALPHA

| ✓ | ID | Size | Prompt |
|---|---|---|---|
| [ ] | `bg-title` | 1920×1080 · — | {STYLE} {SCENE} Looking up into a great bazaar dome at golden hour, a single shaft of light falling from the skylight onto a brass balance scale on a desk below, dust motes in the beam. Keep the upper-centre empty and calm for the logo. |
| [ ] | `logo-cartouche` | 1000×360 · T | {STYLE} {SPRITE} An ornate horizontal illuminated cartouche of gold, lapis and vermilion tazhib, the centre completely blank (the lettering "Muhtasib" is added separately). |
| [ ] | `menu-panel` | 720×860 · T | {STYLE} {SPRITE} A tall rectangular panel of cream paper with a gold-and-lapis illuminated border and rounded corners, blank inside. |

The lettering for "Muhtasib" / "محتسب" is set from a calligraphy font or by a human calligrapher, not by the generator.

---

## 20. UI kit · SLICE (icons ALPHA)

Path `assets/ui/`. The 9-slice assets need **uniform straight edges** with ornament concentrated in the corners. The slice margin is noted for each.

| ✓ | ID | Tag | Size | Prompt (after `{STYLE} {SPRITE}`) |
|---|---|---|---|---|
| [ ] | `ui-border-tazhib` | SLICE | 512×512 · T | A square illuminated border frame (tazhib) in gold, lapis and vermilion, with elaborate corner pieces and a straight repeating band along each side; the centre is fully transparent. 9-slice margin 96 px. |
| [ ] | `ui-panel-parchment` | SLICE | 512×512 · T | A square of cream parchment with an even, uniform texture and a thin gold edge line, slightly rounded corners. 9-slice margin 48 px. |
| [ ] | `ui-button_normal` | SLICE | 360×100 · T | A horizontal lozenge-ended button plaque of lapis-blue lacquer with a gold rim, blank. 9-slice margin 40 px. |
| [ ] | `ui-button_hover` | SLICE | 360×100 · T | {EDIT} Use `ui-button_normal` as the base. Brighter lapis with a warm gold glow on the rim. |
| [ ] | `ui-button_pressed` | SLICE | 360×100 · T | {EDIT} Use `ui-button_normal` as the base. Darker lapis, the rim inset, looking pressed in. |
| [ ] | `ui-day-cartouche` | SLICE | 300×120 · T | A small oval gilt cartouche with a vermilion inner band and a blank centre (the day number is set by Phaser). |
| [ ] | `ui-cursor-pen` | SLICE | 64×64 · T | A reed pen (qalam) pointing to the upper-left corner, its tip at pixel (2,2), with a dark cut nib. |
| [ ] | `ui-cursor-grab` | SLICE | 64×64 · T | A stylised open hand in miniature style, for dragging, drawn simply with an ink outline. |
| [ ] | `ui-tooltip` | SLICE | 256×128 · T | A small paper scrap with a thin ink outline, blank, with a little pointed tail at the bottom centre. 9-slice margin 24 px. |
| [ ] | `ui-icon-settings` | ALPHA | 96×96 · T | Marginalia-style icon: an eight-pointed girih star rosette. |
| [ ] | `ui-icon-sound` | ALPHA | 96×96 · T | Marginalia-style icon: a small santur hammer striking a string. |
| [ ] | `ui-icon-sound-off` | ALPHA | 96×96 · T | {EDIT} Use `ui-icon-sound` as the base. Add a single bold diagonal stroke across it. |
| [ ] | `ui-icon-text-size` | ALPHA | 96×96 · T | Marginalia-style icon: a reed pen beside two dots, one small and one large. |
| [ ] | `ui-icon-hint` | ALPHA | 96×96 · T | Marginalia-style icon: a small lit oil lamp. |
| [ ] | `ui-icon-close` | ALPHA | 96×96 · T | Marginalia-style icon: two crossed reed pens. |
| [ ] | `ui-icon-back` | ALPHA | 96×96 · T | Marginalia-style icon: a curling vine scroll pointing left. |
| [ ] | `ui-icon-codex` | ALPHA | 96×96 · T | Marginalia-style icon: a small closed illuminated book. |

---

## 21. FX particles

| ✓ | ID | Tag | Size | Prompt (after `{STYLE} {SPRITE}`) |
|---|---|---|---|---|
| [ ] | `fx-coin-glint` | SLICE | 64×64 | A small four-pointed gold sparkle. |
| [ ] | `fx-ink-splat` | SLICE | 128×128 | A small irregular splash of dark ink, for the stamp impact. |
| [ ] | `fx-leaf` | SLICE | 64×64 | A single dry golden plane-tree leaf. |
| [ ] | `fx-snowflake` | ALPHA | 32×32 | A single soft white snowflake drawn as a simple six-dot rosette. |
| [ ] | `fx-steam` | SLICE | 128×256 | A soft, pale, curling wisp of steam rising (for tea and bread). |

---

## 22. Open items

- **Warehouse puzzle** (§14) is undesigned. Revise those assets once it exists.
- **`REVIEW-FIQH`** items (lottery ticket, race notice, pigeons, race prize, Codex R7) wait for the consultant's call on gambling props (GDD §13).
- **Act II / III visitors** aren't scripted yet. New cases should draw on the archetype pool first and only add one-off visitors when the story needs a unique face.
- **Women at the booth** (GDD §17 open question) doesn't change this list. Female archetypes and Robab/Fatemeh already appear as visitors. If a woman can *staff* the booth, it needs its own character set.


## Active generation claims — 2026-10-23

- Agent `01a1682b-a037-7871-9772-e890f4e0e3fe`: warehouse assets (`assets/warehouse/`): all nine generated and export-validated on 2026-10-24; per-asset records in `art-src/claims/`. Checkboxes stay unchecked until viewed in game.

- Agent `01a16e2b-ac4d-7f71-924a-8d10b48edcb0`: claimed all currently unclaimed missing manifest assets; per-asset ownership in `art-src/claims/`, queue and prompt set in `art-src/requests/remaining-assets-01a16e2b.json`. Checkboxes stay unchecked until viewed in game.

- Agent `01a17216-43e7-70f1-bc3d-617b29d6c7ed`: reclaimed 36 missing claims from failed/inactive `01a16e32` on 2026-10-25. 29 assets generated and export-validated; seven ending illustrations await `art-src/yusuf-sheet.png` from active owner `01a16e2b`. Queue/prompts: `art-src/requests/remaining-assets-01a17216.json`; validation: `art-src/results/remaining-assets-01a17216-validation.json`. Checkboxes remain unchecked until viewed in game.

- Agent `01a1724e-2418-7cb0-9f8a-749b37389a2b`: all seven ending illustrations generated with built-in image_gen and export-validated at 1920×1080 on 2026-10-25. Used the active character agent’s completed corrected Yusuf sheet as reference; preserved other active claims. Outputs: `assets/endings/`. Prompts: `art-src/requests/remaining-assets-01a1724e.json`; validation: `art-src/results/remaining-assets-01a1724e-validation.json`. Checkboxes remain unchecked until viewed in game.
- Claim reconciliation, 2026-10-26: 92 unfinished claims owned by inactive/unlisted chat `01a16e2b-ac4d-7f71-924a-8d10b48edcb0` were released. Their original records are preserved in `art-src/released-claims/20261026T084418Z/`.

- Agent `01a1778d-b4ca-7811-9a81-9a75de81f6d0` (2026-10-26): claimed 34 missing non-character assets (booth overlays/crowds, documents, coins/meal, moneychanger seal, evidence board, Codex frame and illustrations). Ownership in `art-src/claims/`; prompts/queue in `art-src/requests/remaining-assets-01a1778d-b4ca.json`. Checkboxes remain unchecked until viewed in game.

- Agent `01a1778d-a670-7221-af31-57af5cef7af0` (2026-10-26): generated and export-validated 20 character/scene sprites: Golnar (3), Jarchi (4), seated Ali (1), Mirza Jalal (6), Mirza Hasan (4), coffeehouse gossip figures (2). Saved to `assets/characters/`; originals in `art-src/generated/`. Built-in image generation; final prompts and validation in `art-src/results/remaining-assets-01a1778d-a670-validation.json`. All requested sizes and transparent alpha verified; checkboxes remain unchecked pending in-game review, including blink alignment. Other active agents retain their claims.

- Completion, 2026-10-26 — Agent `01a1778d-b4ca-7811-9a81-9a75de81f6d0`: all 34 claimed non-character assets generated with built-in image_gen and exported at listed dimensions. PNG/alpha checks passed for all 34; portrait mount centre is transparent; `codex-r13` corrected to exactly five coins (four grouped, one separate). Final prompts and revisions: `art-src/requests/remaining-assets-01a1778d-b4ca-final-prompts.json`. Validation: `art-src/results/remaining-assets-01a1778d-b4ca-validation.json`. Raw accepted art: `art-src/generated/`; rejected attempts: `art-src/rejected/01a1778d-b4ca/`. Character agent's claims were preserved. Checkboxes remain unchecked pending in-game review, including seasonal-overlay placement and crowd spacing.

- Claim release, 2026-10-26: all 22 remaining unfinished asset claims released at user request. Original records preserved in `art-src/released-claims/20261026T112837Z/`. The 212 completed generation records remain in `art-src/claims/`; no unfinished assets remain claimed.

- Agent `01a177f9-33ec-7903-8987-25ca6c4c5330` (2026-10-26): claimed all 22 missing, unclaimed visitor archetype assets (10 portraits and 12 blinks). Per-asset ownership in `art-src/claims/`; queue and prompts in `art-src/requests/remaining-assets-01a177f9.json`. Existing completed assets preserved; checkboxes remain unchecked pending in-game review.

- Completion, 2026-10-26 — Agent `01a177f9-33ec-7903-8987-25ca6c4c5330`: generated the final 22 missing assets with built-in image_gen: ten visitor archetype base portraits and twelve matching blink edits. All saved in `assets/characters/` at 384×512 with transparent alpha; raw outputs in `art-src/generated/`. All 322 manifest paths now exist. Final prompts: `art-src/requests/remaining-assets-01a177f9-final-prompts.json`; validation: `art-src/results/remaining-assets-01a177f9-validation.json`. Existing assets and other agents’ records preserved. Blink edits contain differences outside the eyes and require sprite-swap alignment review before animation acceptance. Checkboxes remain unchecked pending in-game review.
