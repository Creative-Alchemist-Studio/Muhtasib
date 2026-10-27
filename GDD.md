# MUHTASIB
### Game Design Document — v0.1 (Concept Draft)

*Working title. Alternative: "Tarazu" (The Scale).*
*Last updated: 20 October 2026*

---

## Table of Contents

1. [Overview](#1-overview)
2. [Design Pillars](#2-design-pillars)
3. [Setting & Story](#3-setting--story)
4. [Core Gameplay Loop](#4-core-gameplay-loop)
5. [Mechanics](#5-mechanics)
6. [Rule Progression](#6-rule-progression)
7. [Characters](#7-characters)
8. [Systems, State & Endings](#8-systems-state--endings)
9. [Art Direction](#9-art-direction)
10. [Audio](#10-audio)
11. [UI / UX & Accessibility](#11-ui--ux--accessibility)
12. [The Hidden Curriculum](#12-the-hidden-curriculum)
13. [Fiqh Accuracy & Review Process](#13-fiqh-accuracy--review-process)
14. [Business Model](#14-business-model)
15. [Production Roadmap](#15-production-roadmap)
16. [Risks & Mitigations](#16-risks--mitigations)
17. [Open Questions](#17-open-questions)
- [Appendix A — Sample Case Scripts](#appendix-a--sample-case-scripts)
- [Appendix B — Glossary](#appendix-b--glossary)
- [Appendix C — References](#appendix-c--references)

---

## 1. Overview

**Logline.** *Papers, Please* in a Persian bazaar. You are the new market inspector: weigh the goods, read the contracts, catch the cheats, and decide who walks away — while your own family's survival depends on the coins in your purse.

**Elevator pitch.** Yusuf, a former scribe, is appointed *muhtasib* (market inspector) of the great covered bazaar of Sepahan after his predecessor vanishes. Every day, merchants, borrowers, gamblers and grain dealers line up at his booth. Each one is a small puzzle: a stone weight that sounds hollow, saffron that bleeds too fast, a loan deed with a clause hidden in the margin. The rules grow every morning, and so do the stakes: a charming moneylender with friends in the governor's palace, a widow watering her milk to feed her children, a brother-in-law about to lose his shop — and a guild quietly filling its warehouses before winter.

Players never sit through a lesson. They learn what riba, khums, gambling and hoarding are the way *Monopoly* teaches capitalism: by living inside rules, and watching what those rules do to a city.

| | |
|---|---|
| **Genre** | Narrative inspection & deduction game |
| **Perspective** | First-person desk view (2D) |
| **Platforms** | PC (primary); tablet and phone (secondary — desk interactions map naturally to touch) |
| **Audience** | Anyone who enjoys puzzle and story games. No prior knowledge of Islamic finance required. |
| **Rating target** | 12+ |
| **Session** | One in-game day ≈ 6–10 minutes |
| **Campaign** | 30 days, ≈ 6–8 hours; multiple endings encourage replays |
| **Languages** | Persian and English at launch; Arabic, Turkish, Urdu, Indonesian/Malay as stretch goals |

### 1.1 Why this game, why this format

- **The player judges; the player never sins.** Unlawful transactions become puzzles to *detect*, not actions to *perform*. This avoids simulating gambling or usury for fun, while temptation stays alive through bribes and family needs.
- **Rules with reasons.** In *Papers, Please*, rules are arbitrary bureaucracy. Here every rule has a logic, and the game proves it by showing consequences the next morning.
- **A fresh setting.** A Safavid-inspired bazaar rendered in Persian miniature style looks unlike anything else on the market.

---

## 2. Design Pillars

1. **The scale is fun.** Inspection must be tactile and satisfying on its own: weights clink, pans sway, saffron bleeds in water, stamps thump. If the desk isn't fun with no story at all, nothing else will save it.
2. **Every rule has a reason.** No rule is introduced without at least one later consequence that shows *why* it exists.
3. **Temptation is real.** Breaking the rules must sometimes look smart: a bribe that pays for medicine, a powerful man who is easier to obey than to refuse.
4. **Never preach.** No hadith pop-ups, no quizzes, no lectures. Characters speak like people, the Crier reports like a gossip, and deeper explanations live in an optional Codex.
5. **Skill, not luck.** Cases are deterministic puzzles. No dice, no random rewards, no loot boxes. The game's own structure embodies its message: success comes from attention and judgment, not chance.

---

## 3. Setting & Story

### 3.1 The world

**Sepahan** — a fictional city modeled on Safavid-era Isfahan (Sepahan is an old name for Isfahan). Fictionalizing gives freedom with history while keeping the texture: the covered bazaar with its skylit domes, caravanserais, the coppersmiths' row, the Qeysarieh gate, the governor's palace, a mosque at the bazaar's heart.

Setting the game in the past also keeps it out of present-day disputes (for example, whether modern bank interest counts as riba), while the lessons transfer naturally to today.

### 3.2 Premise

Autumn. Mirza Hasan, the bazaar's muhtasib, has disappeared. The governor's office appoints **Yusuf**, a scribe known for careful handwriting and an empty purse, to take over his booth. Yusuf has a wife, a young daughter, an ailing mother, rent due every evening, and winter coming.

The name is deliberate. In the Qur'an (12:47–49), the Prophet Yusuf saves Egypt by storing grain *honestly* against a famine. Our Yusuf faces the opposite: men storing grain to *cause* one.

### 3.3 The central mystery: The Winter Grain

A ring of grain merchants, financed by the moneylender **Haj Samad** and protected by the governor's steward **Mirza Jalal**, is buying up the city's wheat and barley to create a shortage before winter. Mirza Hasan found out. Over thirty days, Yusuf can find his predecessor's hidden notebook, collect evidence from ledgers and warehouse inspections, and decide what to do with it — or take his share.

### 3.4 Structure

| Act | Days | Title | Focus |
|---|---|---|---|
| I | 1–10 | **The Scale** | Learning the job: weights, adulteration, loans, exchange, gambling, hoarding. Ends with the discovery of Mirza Hasan's notebook. |
| II | 11–20 | **The Ledger** | Contracts get cleverer: forward sales, partnerships, currency exchange. The conspiracy takes shape. Yusuf's own khums year-end falls on Day 20. |
| III | 21–30 | **Winter** | Bread prices climb, palace decrees contradict the rulebook, the community must survive. Climax and endings. |

### 3.5 Tone

Warm, human and often funny, with real weight underneath. The bazaar is a stage of recurring characters with running jokes, under a slowly darkening sky.

In Hafez's poetry, the muhtasib is a stock figure of stern hypocrisy. The game invites the player to become that man — or to prove the poet wrong. Epigraphs from Hafez (public domain; chosen with a literary consultant) open each act.

---

## 4. Core Gameplay Loop

```
  MORNING              BAZAAR (the booth)                 EVENING (home)
  The Crier    ──▶    Visitors, one case at a time   ──▶   Wages vs. expenses   ──▶  next day
  news & gossip       inspect · compare · question         family needs
  new rulebook page   verdict & stamp                      personal choices
                      (noon break at midday)               (bribes, loans, khums)
```

### 4.1 Morning — The Crier (≈ 1 min)

The *jarchi* (town crier) — later joined by coffeehouse gossip — opens each day with:

- **Consequences** of yesterday's verdicts. *"The tailor whose loan you sealed has closed his shop. Haj Samad's nephew opens there tomorrow."*
- **New decrees** — new pages for the rulebook, sometimes from the qadi, sometimes from the palace.
- **Story hooks** — rumours, prices, weather.

The Crier is the game's real teacher: it is where the player learns *why* a rule exists, by hearing what happened when it was broken.

### 4.2 Bazaar — The Booth (≈ 5–8 min)

Visitors arrive one at a time. Each brings some combination of goods, weights, documents and a claim. The player:

1. **Inspects** — uses the tools on the desk.
2. **Compares** — links two pieces of evidence (a clause and a rule, a seal and the registry) to reveal a discrepancy.
3. **Questions** — raising a discrepancy prompts the visitor's response, which may resolve it or deepen it.
4. **Rules** — stamps a verdict.

**Time.** A beam of light from the dome's skylight crosses the floor; that is the clock. At midday the noon call to prayer pauses the bazaar for a short **noon break** — a breather to reread the rulebook, eat with the apprentice and overhear rumours. The day ends at sunset; anyone still in line goes home, and their cases earn no wage.

### 4.3 Evening — Home (≈ 1 min)

A ledger screen in the tradition of *Papers, Please* and *This War of Mine*:

- **Income:** wages, plus anything else in the purse.
- **Expenses:** rent, bread, lamp oil or firewood, medicine, the daughter's school fee.
- **Family status:** hunger, cold and health for each member.
- **Personal decisions:** what to do with a bribe pouch, whether to lend to a relative, charity — and on Day 20, Yusuf's own khums.

---

## 5. Mechanics

### 5.1 The desk and its tools

Tools are introduced one at a time; each new tool should feel like a small celebration.

| Tool | Unlocked | Use |
|---|---|---|
| **Scale & official weights** | Day 1 | Drag the merchant's weight to one pan and the sealed official weight to the other. Catches light, hollow and filed weights. |
| **Rulebook** (*Daftar-e Ahkam*) | Day 1 | Grows daily; tabbed by topic. Key terms link to the Codex. |
| **Water bowl & drop slate** | Day 2 | Saffron test (genuine threads release colour slowly; dyed fakes bleed at once). Milk drop test (pure milk holds its shape; watered milk runs). |
| **Pan swap** | Day 3 | Move the goods to the other pan to catch scales with unequal arms. |
| **Qadi referral** | Day 3 | Send a case to the judge. Always safe, but costs a large slice of daylight. The honest answer to genuinely disputed cases. |
| **Magnifier & seal registry** | Day 4 | Check seals and signatures against the registry of guild seals. |
| **Debtors' ledger** | Day 7 | Cross-reference names across contracts to expose linked transactions. |
| **Warehouse warrant** | Day 9 | Inspect a merchant's storehouse — a short scene with its own puzzle. |
| **Mirza Hasan's notebook** | Day 10 | Evidence board for the conspiracy; links cases across days. |

### 5.2 Anatomy of a case

Every case is authored with the same fields (full examples in Appendix A):

- **Visitor(s)** and what they present — goods, weights, documents
- **Claim** — what they say
- **The tell** — the discrepancy, if any
- **Correct verdict**
- **Consequences** of each possible verdict — delivered through the Crier, the home economy, or story flags
- **Fiqh tag** — the ruling the case depends on, with its review status (see §13)

Roughly **a third of all cases are honest**. Catching cheats is half the skill; not punishing the innocent is the other half.

### 5.3 Verdicts

| Verdict | When |
|---|---|
| **Approve** | The goods or the transaction are lawful. The deed is sealed. |
| **Reject** | The contract is unlawful and is not sealed. |
| **Fine & confiscate** | Fraud in weights or goods. |
| **Reject with advice** | Unlocked Day 5. Reject, and show the lawful alternative (e.g. "sell your wheat for coin, then buy barley"). Slower, but raises Mercy and Bazaar Trust. |
| **Order to sell** | Hoarding cases, Day 9 onward. |
| **Refer to qadi** | Any time from Day 3. Never wrong, always slow. |

### 5.4 Wages and citations

- Each correct verdict earns a wage (placeholder: 4 shahi).
- Wrong verdicts are not always caught at once. Some are flagged by the supervisor at day's end (**citations**); others surface days later through the Crier.
- Three citations in one day dock the wage. Accumulated citations put the post at risk (the early *Dismissed* ending).

### 5.5 Questioning

Linking two pieces of evidence that conflict — for example a margin clause and the rulebook line *"any stipulated benefit"* — opens a short exchange. Visitors may confess, bluff, explain, or reveal new information. Questioning is optional, but it pays: fewer complaints, more evidence, better character moments.

### 5.6 Bribes

From Day 8, visitors may leave a pouch among their papers. The player can:

- **Return it** — drag it back across the desk.
- **Pocket it** — drag it into the drawer.

Pocketed coins are **tainted**: visually distinct (darker, with a duller sound). They spend like any other coin, but the game remembers every one. The giver expects favours, tainted coins can be used for blackmail later, and they shape the endings. Returning them is possible until a story deadline.

Pocketing a bribe and then ruling against the giver is possible — and dangerous: Standing with the palace drops sharply.

### 5.7 Home economy

All numbers are placeholders for prototype tuning.

| Expense | Cost per day (shahi) | Notes |
|---|---|---|
| Rent | 8 | Fixed |
| Bread | 4 → 12+ | Tied to the **Bread Price Index**, driven by hoarding verdicts and story |
| Lamp oil / firewood | 2 → 6 | Firewood replaces lamp oil in Act III |
| Medicine | 6 | Only while the mother is ill |
| School (*maktab*) fee | 2 | Skipping it has a story cost for the daughter |

A good day in Act I earns 30–40 shahi, leaving a thin margin that tightens in Act III. That tightness is the point: honesty should cost something.

Hoarding cases loop back here directly: let a grain hoarder go, and Yusuf's own bread costs more a few days later.

### 5.8 Qard al-hasan (interest-free loans)

In the evenings, people come to Yusuf for help — a neighbour, a relative, a visitor whose contract he rejected that morning. He can lend without interest. Repayment is slow and uncertain, but borrowers become allies whose help matters in Act III, and lending feeds the **Community Fund**.

### 5.9 Khums (Yusuf's own)

Yusuf's khums year-end (*sar-e sal-e khumsi*) falls on **Day 20**, a date fixed by the story. That evening the ledger shows his annual surplus: savings left after the year's living expenses (*mu'una*). Household items bought for genuine needs during the year count as expenses; savings do not.

The player decides whether to pay one-fifth of the surplus. Paid khums goes to the local representative (*wakil*) and reaches the people of the bazaar. Over the following days the Crier reports where it went — winter coats for the widow's children, the schoolteacher's stipend — and it strengthens the Community Fund before winter.

**Tainted coins** appear in a separate column on the khums ledger. They are not Yusuf's to give, and paying khums on them does not make them his; the only remedy is returning them to their owners.

**Design rule:** paying khums never triggers a supernatural reward, and not paying it never triggers a supernatural punishment. Consequences are social and systemic. An unpaid khums is recorded as an open obligation and acknowledged in the epilogue.

### 5.10 The Codex

An optional, beautifully illustrated encyclopedia. A new entry unlocks with each rule. Every entry contains:

- A plain-language explanation (≈ 100 words)
- The reasoning behind the rule
- References (Qur'an verse numbers, hadith collections)
- Notes where schools of law or individual jurists disagree

The Codex is never forced on the player. It is there for those who become curious — which is the real goal of the game.

---

## 6. Rule Progression

### Act I — The Scale (Days 1–10)

| Day | New rule / tool | Example cases | The twist |
|---|---|---|---|
| 1 | Weights & measures; scale and official weights | Rice seller, honest spice merchant, hollow stone | A stone that looks identical to the official one, but knocks hollow and weighs light |
| 2 | Adulteration (*ghish*); water bowl, drop slate | Saffron, milk, ghee | Honest saffron from another region *looks* wrong but passes the test — don't trust appearances |
| 3 | Rigged scales; loan riba (any stipulated excess on a loan); qadi referral | Unequal-arm scale; loan of 40, repay 50 | The excess isn't money: a clause giving the lender cheap rent on the borrower's shop is still riba |
| 4 | Gifts on repayment; seal registry | Borrower repays 40 and adds 4 as thanks | Same numbers as Day 3 — but nothing was stipulated in the deed, so it is lawful |
| 5 | Exchange riba (same kind, sold by weight or measure); *Reject with advice* | Wheat for more wheat; wheat for more barley; eggs by count | Wheat and barley count as one kind; eggs sold by count fall outside the rule |
| 6 | Gambling vs. permitted contests | Lottery tickets; bets on pigeons; a horse-race prize | A prize for the winning rider is permitted; spectators' side-bets on the same race are not |
| 7 | Disguised riba; debtors' ledger | Haj Samad's two cloth sales | With a stipulated buyback, it is riba; without one, the case is disputed — refer it to the qadi |
| 8 | Bribes appear | A pouch among the papers | The first pouch comes from someone you would have approved anyway |
| 9 | Hoarding (*ihtikar*); warehouse warrant | A silk warehouse; a grain warehouse | Hoarding concerns staple foods when people are in need — not luxury goods |
| 10 | Review day; Act I climax | Mixed cases | Mirza Hasan's notebook turns up in the booth's hidden drawer |

### Act II — The Ledger (Days 11–20)

New topics, in order (exact days set during prototyping):

- **Forward sale (*salam / salaf*).** Lawful when quantity, quality, full upfront price and delivery date are all specified. *Twist:* a deed that leaves the quality vague.
- **Currency exchange (*sarf*).** Gold and silver change hands in the same sitting. *Twist:* a moneychanger who "will bring the rest tomorrow".
- **Partnership (*mudaraba*).** One partner brings capital, the other labour. A caravan is robbed — who bears the loss? (The investor, unless the worker was negligent or broke the agreed terms.)
- **Lease (*ijara*).** Shop rentals, wear-and-repair disputes.
- **Mash Ghanbar's turn (Day 12).** His saffron is genuine this time; a player who has stopped testing will wrongly reject him.
- **The conspiracy escalates:** linked contracts across days, warehouse inspections, Mirza Jalal's growing interest in Yusuf.
- **Day 20 — khums year-end** at home.

### Act III — Winter (Days 21–30)

- Bread prices spike; queues form at the bakeries; firewood grows scarce.
- **Palace decrees** begin to contradict the rulebook — for example, exempting the steward's warehouses from inspection. The player must choose between authority and the law.
- Hoarding cases multiply. The **Community Fund** (khums, qard al-hasan, charity) decides how well ordinary people survive.
- Days 28–30: confrontation with the grain ring; endings.

---

## 7. Characters

| Character | Role | Arc / hook |
|---|---|---|
| **Yusuf** | Protagonist, the new muhtasib | Careful, poor, untested. The player decides who he becomes. |
| **Soraya** | His wife | Runs the household; her notes in the evening ledger are the family's voice. |
| **Golnar** (8) | His daughter | Loves school; asks innocent questions that land hard — *"Why is it bad if everyone agreed?"* |
| **Bibi Khanom** | His mother | Falls ill in Act I; medicine is the first real financial pressure. |
| **Kazem** | Brother-in-law, a potter | Drowning in debt. In Act II he needs Haj Samad's money and asks Yusuf to seal the deed. |
| **Haj Samad** | Moneylender | Charming, generous with tea, never raises his voice. Every visit brings a cleverer contract. Friends in the palace. |
| **Mash Ghanbar** | Saffron seller (recurring comic) | Tries a more absurd trick on every visit — until the day he's honest. |
| **Robab** | Widow, milk seller | Waters her milk to feed her children. The game's hardest mercy decisions revolve around her. |
| **Ostad Hamid** | Old coppersmith | Honest and gruff; quietly runs a qard al-hasan fund. Becomes Yusuf's mentor if trusted. |
| **Sheikh Morteza** | The qadi | Patient and slow; his rulings cost daylight but never mislead. |
| **Mirza Jalal** | The governor's steward | The power behind the grain ring. Polite until he isn't. |
| **The Jarchi** | Town crier | Comic narrator of consequences. Loves exaggeration; never lies. |
| **Ali** | Yusuf's apprentice | Diegetic hint system: whispers suggestions on easier difficulty settings. |
| **Mirza Hasan** | The vanished muhtasib | Present only through his notebook — until the end. |

---

## 8. Systems, State & Endings

### 8.1 Hidden state

| Variable | Driven by | Affects |
|---|---|---|
| **Accuracy** | Correct vs. wrong verdicts; citations | Wages, dismissal |
| **Mercy** | Compassionate choices (paying a fine for someone, advising instead of punishing) | Endings, ally behaviour |
| **Integrity** | Tainted coins, favours granted | Endings, blackmail events |
| **Standing** | Relations with the palace | Decrees, pressure, protection |
| **Bazaar Trust** | Fairness over time | High trust → honest merchants bring tips and clues; low trust → more fraud attempts |
| **Bread Price Index** | Hoarding verdicts, story | Home expenses, severity of Act III |
| **Community Fund** | Khums, qard al-hasan, charity (Yusuf's and his allies') | How the poor survive the winter |
| **Evidence** | Notebook links, warehouse findings, questioned cases | Whether the grain ring can be exposed |
| **Family** | Hunger, cold, health per member | Family-related endings |

### 8.2 Endings (draft)

1. **The Bazaar Remembers** *(best)* — Ring exposed, Integrity high, Community Fund strong. When Mirza Jalal has Yusuf dismissed, the bazaar closes its shutters in protest until he is reinstated. The city survives the winter.
2. **The Iron Scale** — Ring exposed, Integrity high, Mercy low. Order is restored; the bazaar respects Yusuf, and fears him.
3. **Bread and Silence** — Integrity high, Evidence too thin. Yusuf stays clean and powerless; the ring profits from the famine.
4. **The Muhtasib of the Poems** — Integrity low, purse full. Yusuf prospers as the city starves: the hypocrite Hafez wrote about.
5. **The Empty Table** — A family member is lost to poverty, cold or illness.
6. **Dismissed** — Too many citations. Can happen on any day.
7. ***The Guild*** *(secret)* — Yusuf joins the grain ring.

---

## 9. Art Direction

- **Style:** Persian miniature painting (*negargari*), adapted for readability — flat perspective; rich pigments (lapis blue, saffron yellow, vermilion, malachite); gold leaf for UI accents. *Pentiment* is the key reference for turning a historical art tradition into a playable visual language.
- **Composition:** the upper third shows the booth window and the visitor (a miniature-style figure with subtle idle animation); the lower two-thirds is the desk.
- **Documents:** decorative headers in nasta'liq and shekasteh, but all gameplay-critical text in a clear, readable face. Readability always wins.
- **The light beam:** both clock and mood. Golden in autumn; thin and blue-grey by Act III.
- **Seasonal palette:** autumn warmth gives way to winter austerity across the three acts.

---

## 10. Audio

- **Ambience:** layered bazaar sound — coppersmiths' hammers, crowds, caravan bells, rain on the domes in winter.
- **Desk foley matters most:** weights clinking, pans settling, a hollow knock on a fake stone, paper, the stamp. Every tool needs a satisfying sound.
- **Time cues:** the noon and sunset calls to prayer mark the day's structure. Recorded and used with respect — never as a sound effect for comedy or failure.
- **Music:** Persian classical instruments (tar, setar, kamancheh, santur, tombak). Sparse during cases; fuller in mornings and evenings.
- **Voice:** greetings and short barks voiced; dialogue in text, to keep localization affordable.

---

## 11. UI / UX & Accessibility

- **Diegetic UI:** everything lives on the desk. No floating HUD.
- **Input:** drag and drop for weights, documents and stamps; identical with mouse and touch.
- **Compare mode:** select two items to check them against each other.
- **Difficulty modes:**
  - *Story* — no timer, apprentice hints on
  - *Standard* — default
  - *Muhtasib* — stricter supervisor, no hints
- **Accessibility:**
  - No test relies on colour alone (saffron bleed also differs in speed and texture; the hollow stone also has sound and weight cues)
  - Adjustable text size; dyslexia-friendly font option
  - Time pressure can be relaxed or turned off at any time
  - Full subtitles for every audio cue

### 11.1 Onboarding

Day 1 has one rule, one tool and only a handful of visitors. The first visitor is a friendly old grocer who walks Yusuf through the scale in conversation. No text walls, no tutorial pop-ups.

---

## 12. The Hidden Curriculum

What players learn — and how — without ever being taught.

| Concept | Mechanic | What the player feels |
|---|---|---|
| Honest measure (Qur'an 83:1–3) | Scale, weights, pan swap | The satisfaction of catching a cheat; the sting of being fooled |
| Adulteration (*ghish*) | Water bowl, drop test | Appearances lie; tests don't |
| Loan riba (2:275–279) | Loan deeds with stipulated benefits | A guaranteed gain on a loan shifts the whole risk onto the borrower — and the Crier shows who ends up owning the shop |
| Gift vs. riba | Day 3 vs. Day 4 cases | The difference lies in the *condition*, not the number |
| Exchange riba | Wheat / barley / egg cases | Surprising but learnable rules, and a lawful alternative (sell for coin, then buy) |
| Gambling (5:90–91) vs. permitted contests | Day 6 cases | In gambling, wealth changes hands without being created; skill contests are a different category |
| Disguised riba | Linked contracts, debtors' ledger | A trick doesn't change what a deal really is |
| Hoarding (*ihtikar*) | Warrants, Bread Price Index | One man's warehouse becomes everyone's bread price — including yours |
| Bribery (2:188) | Pouches, tainted coins | Small money, long memory |
| Recording debts (2:282) | The whole document system | Clear contracts protect the weak |
| Qard al-hasan | Evening loans, allies | Lending without interest builds something interest can't |
| Khums (8:41) | Day 20 ledger, Community Fund | A share of surplus that returns to the city as warmth in winter |

**Rule of thumb:** if a concept can only be delivered as text, it doesn't belong in the game. It belongs in the Codex.

---

## 13. Fiqh Accuracy & Review Process

- Default rulings follow mainstream **Twelver Shia (Ja'fari)** jurisprudence, simplified for play. Khums on business surplus is specific to Shia law, and many details vary between jurists.
- **Every ruling used in a case carries a fiqh tag and a review status.** No case ships until a qualified consultant has signed off on its ruling.
- Where jurists disagree, the game does not take sides: such cases are designed to go to the qadi, and the Codex notes the disagreement.
- **Gambling depiction:** the player never gambles. No dice, card games or betting mechanics appear in gameplay. Whether dice or other gambling objects may appear as *props* in scenes is to be confirmed with the consultant.
- **Religious figures:** the qadi and any clergy are written with dignity. No prophets or Imams are depicted.

### 13.1 Initial rulings register

| # | Ruling | Used in | Status |
|---|---|---|---|
| R1 | Short-weighting and false measures are forbidden | Days 1–3 | Pending review |
| R2 | Selling adulterated goods as pure is forbidden | Day 2+ | Pending review |
| R3 | Any stipulated benefit in a loan (money or otherwise) is riba | Day 3+ | Pending review |
| R4 | An unstipulated extra given freely by the borrower is permitted | Day 4 | Pending review |
| R5 | Exchange riba applies to same-kind goods sold by weight or measure; wheat and barley count as one kind; goods sold by count are excluded | Day 5 | Pending review |
| R6 | Selling for coin, then buying with coin, is a lawful alternative | Day 5 | Pending review |
| R7 | Prize contests in horse racing and archery (*sabq wa rimaya*) are permitted; spectators' side-bets are not | Day 6 | Pending review |
| R8 | A credit sale with a stipulated cash buyback at a lower price is riba; without the stipulation it is disputed | Day 7 | Pending review |
| R9 | Hoarding applies to staple foods (e.g. wheat, barley, dates, raisins, oil) when people are in need; the hoarder can be compelled to sell | Day 9+ | Pending review |
| R10 | Conditions of a forward sale (*salam*) | Act II | Pending review |
| R11 | Gold and silver exchange must be completed hand to hand in the same sitting | Act II | Pending review |
| R12 | In *mudaraba*, loss of capital falls on the investor unless the worker was negligent or broke the terms | Act II | Pending review |
| R13 | Khums: one-fifth of annual surplus after living expenses; the personal khums year | Day 20 | Pending review |
| R14 | Bribes must be returned to the giver; paying khums does not make them lawful | Day 8+ | Pending review |

---

## 14. Business Model

- **Premium, one-time purchase.** No ads, no loot boxes, no gacha, no paid randomness of any kind. A game about honest trade should trade honestly.
- **Possible expansion:** a new campaign in another bazaar — for example a Tabriz-inspired city on the Silk Road, with caravans and partnership-heavy cases.

---

## 15. Production Roadmap

Each milestone exists to answer specific questions before the next one begins.

| Milestone | Content | Questions it must answer |
|---|---|---|
| **P0 — Paper / HTML prototype** | Days 1–3, placeholder art | Is the scale fun on its own? Is reading a deed fun? Is the time pressure right? |
| **P1 — Rules prototype** | Day 1–10 cases, greybox | Do the twists land? Can players learn the rules unaided? Does the Crier make the "why" clear? |
| **Vertical slice** | One complete day in final art, audio and UI | Does the miniature style stay readable? Does it feel like the finished game? |
| **Alpha** | All 30 days, all endings, placeholder polish | Is the economy balanced? Do the endings feel earned? |
| **Beta** | Content complete, localization, fiqh sign-off | Playtests across audiences, including non-Muslim players |
| **Launch** | PC first; mobile to follow | |

---

## 16. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| The game feels preachy | Pillar 4; playtest specifically for "did you feel lectured?"; move any lecturing text to the Codex |
| A ruling is wrong | Rulings register; consultant sign-off before content lock; qadi referral for disputed cases |
| Rules feel foreign or arbitrary to newcomers | Every rule is introduced through a concrete case and paid off by a consequence; the rulebook uses plain language |
| Calligraphy hurts readability | Decorative script on headers only; gameplay text in a clear face |
| Too much reading | Keep documents short; lean on tactile cases (weights, tests) in early days |
| Political sensitivity | Historical, fictionalized setting; corruption is personal, not commentary on any present-day institution |
| Respectful use of religious elements (call to prayer, clergy) | Cultural consultant; explicit guidelines in the style guide |

---

## 17. Open Questions

- Fictional Sepahan, or real Isfahan?
- Should the Codex include notes for other schools of law, to support localization in Sunni-majority markets (where, for example, khums on business surplus does not apply)?
- How much dialogue is voiced?
- Does Act III need a mechanic beyond the desk (e.g. a short warehouse-raid sequence), or does the desk remain the whole game?
- Is 30 days the right length, or should Act II be shorter?
- How central should women in the bazaar be — merchants, buyers, Robab, Soraya — and can a woman ever stand at the booth?

---

## Appendix A — Sample Case Scripts

### Case 1-3 · The Hollow Stone

- **Visitor:** Abbas, a grocer
- **Presents:** a sack of rice; his own one-*man* weight
- **Claim:** "One full man, on my father's grave."
- **The tell:** Against the official one-man weight, his side of the scale rises slightly. Tapping the stone produces a hollow knock.
- **Correct verdict:** Fine & confiscate.
- **If approved:** Crier, Day 2 — *"Abbas the grocer is doing a fine trade. His customers are doing a fine job of being hungry."* Bazaar Trust −1.
- **Fiqh:** R1

### Case 2-1 · Mash Ghanbar's Golden Threads

- **Visitor:** Mash Ghanbar
- **Presents:** a jar of "saffron"
- **Claim:** "From Qaenat. My aunt picked it by moonlight. She sings to every flower."
- **The tell:** In the water bowl, the threads bleed red at once and turn pale.
- **Correct verdict:** Fine & confiscate.
- **On rejection:** *"My aunt will be heartbroken. She's never been wrong before."* He returns on Day 5 with safflower — and on Day 12 with the real thing.
- **Fiqh:** R2

### Case 3-4 · The Kind Landlord

- **Visitors:** Haj Samad; Naser, a young tailor
- **Presents:** a loan deed — 40 shahi, repay 40 shahi in three months
- **Clause (in the margin, small script):** "The borrower shall lease his shop to the lender's nephew at 1 shahi per month for the term of the loan."
- **The tell:** The repayment is exact, but the clause is a stipulated benefit (Rulebook, Day 3).
- **Correct verdict:** Reject.
- **Haj Samad, smiling:** *"You're new, Mirza. We'll have tea sometime."*
- **If approved:** Crier, Day 6 — Naser's shop now sells the nephew's cloth; Naser sews in the back room for a wage.
- **Fiqh:** R3

### Case 4-2 · The Grateful Borrower

- **Visitors:** Ostad Hamid; Fatemeh, a carpet weaver
- **Presents:** a loan deed for 40 shahi with no conditions. She repays 40 and sets 4 more on the desk.
- **Claim:** "The extra is my thanks. He asked for nothing."
- **The tell:** None — the deed contains no stipulation.
- **Correct verdict:** Approve.
- **If rejected:** Citation. Ostad Hamid: *"Since when is gratitude a crime, Muhtasib?"*
- **Fiqh:** R4

### Case 5-3 · Wheat for Barley

- **Visitors:** two farmers
- **Presents:** an exchange deed — 10 man of wheat for 12 man of barley, same day
- **Claim:** "Different grains, different prices. Everyone does this."
- **The tell:** Rulebook, Day 5: for this rule, wheat and barley count as one kind.
- **Correct verdict:** Reject — or *Reject with advice*: sell the wheat for coin, then buy the barley.
- **Fiqh:** R5, R6

### Case 7-2 · Two Honest Sales

- **Visitors:** Haj Samad; Kazem (Yusuf's brother-in-law)
- **Presents:**
  - *Deed A* — Haj Samad sells Kazem a bolt of cloth for 60 shahi, due in two months.
  - *Deed B* — Haj Samad's servant buys the same bolt from Kazem for 50 shahi cash, the same day.
- **The tell:** Deed A's margin reads "on condition the buyer resells the cloth to the seller's household for 50 in cash." The debtors' ledger links Kazem to Haj Samad.
- **Correct verdict:** Reject both.
- **Variant (Day 15):** the same two sales with no clause. Correct verdict: Refer to qadi.
- **Evening:** Kazem comes to Yusuf's door that night and asks him for an interest-free loan.
- **Fiqh:** R8

### Case 9-2 · Two Warehouses

- **Warrant 1:** a silk merchant's storehouse, bolts stacked to the ceiling. **Correct:** no action.
- **Warrant 2:** a grain merchant's storehouse, full sacks while bakery queues grow. **Correct:** Order to sell.
- **If the grain warehouse is ignored:** Bread Price Index +2 for three days; the Crier reports a fight at a bakery; Yusuf's own bread costs more.
- **Fiqh:** R9

---

## Appendix B — Glossary

| Term | Persian | Meaning in the game |
|---|---|---|
| Muhtasib | محتسب | Market inspector — the player |
| Hisba | حسبه | The office of market inspection |
| Riba | ربا | Usury: unlawful excess in loans or in same-kind exchange |
| Riba al-qard | ربای قرضی | Riba in loans: any stipulated benefit |
| Riba al-mu'amala | ربای معاملی | Riba in exchange: unequal same-kind trades of goods sold by weight or measure |
| Qard al-hasan | قرض‌الحسنه | Interest-free loan |
| Khums | خمس | One-fifth of annual surplus (Shia law) |
| Mu'una | مؤونه | Living expenses, excluded from the khums calculation |
| Sar-e sal-e khumsi | سر سال خمسی | One's personal khums year-end |
| Ghish | غش | Adulteration: selling mixed goods as pure |
| Kam-forushi / Tatfif | کم‌فروشی / تطفیف | Short-weighting |
| Qimar / Maysir | قمار / میسر | Gambling |
| Sabq wa rimaya | سبق و رمایه | Permitted prize contests in racing and archery |
| Ihtikar | احتکار | Hoarding of staple foods |
| Salam / Salaf | سلم / سلف | Forward sale, price paid upfront |
| Sarf | صرف | Gold and silver currency exchange |
| Mudaraba | مضاربه | Capital-and-labour partnership |
| Ijara | اجاره | Lease |
| Rishva | رشوه | Bribe |
| Qadi | قاضی | Judge |
| Jarchi | جارچی | Town crier |
| Hojreh | حجره | Shop or booth in the bazaar |
| Man | من | Unit of weight (≈ 3 kg, the Tabriz *man*) |
| Shahi / Abbasi | شاهی / عباسی | Coins; 1 abbasi = 4 shahi |
| Maktab | مکتب | Traditional primary school |

---

## Appendix C — References

**Games**
- *Papers, Please* (Lucas Pope, 2013) — core loop, rule escalation, family economy
- *Return of the Obra Dinn* (Lucas Pope, 2018) — deduction and evidence linking
- *Pentiment* (Obsidian Entertainment, 2022) — historical art tradition as visual language; consequences that surface later
- *This War of Mine* (11 bit studios, 2014) — the moral cost of survival
- *The Landlord's Game* / *Monopoly* — teaching a worldview through rules alone

**Texts**
- Qur'an: 2:188, 2:275–279, 2:282, 5:90–91, 8:41, 12:47–49, 83:1–3
- The *Divan* of Hafez — the muhtasib as a literary figure
- Practical law manuals (*resaleh*) of contemporary jurists — source for the rulings register
