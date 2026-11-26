import Phaser from "phaser";
import { returnableBribes } from "../core/affordances";
import type { FamilyId, FamilyMember } from "../core/types";
import { STRINGS } from "../strings/fa";
import { session } from "../view/session";
import { bodyText, headerText } from "../view/text";
import { addSettings, button, modal, paragraph } from "../view/ui";

const FIGURES: { id: FamilyId; x: number }[] = [
  { id: "soraya", x: 640 },
  { id: "golnar", x: 400 },
  { id: "bibi", x: 160 },
];
const LEDGER = { x: 800, y: 172 };
const NEEDS = [
  { key: "hunger", ok: "icon-bread_ok", low: "icon-bread_low" },
  { key: "cold", ok: "icon-warmth_ok", low: "icon-warmth_low" },
  { key: "sickness", ok: "icon-health_ok", low: "icon-health_low" },
] as const;
const INK = "#2a1a10";

/** The evening ledger: income against expenses, the family's state, and any knock at the door. */
export class HomeScene extends Phaser.Scene {
  constructor() {
    super("home");
  }

  create(data: { reply?: string } = {}) {
    this.cameras.main.fadeIn(350);
    const s = session();
    const state = s.campaign.state;
    this.add.image(0, 0, "bg-home_act1").setOrigin(0).setDisplaySize(1920, 1080);
    this.add.text(1350, 0, STRINGS.homeTitle(state.day), headerText({ fontSize: "46px" })).setOrigin(0.5, 0).setShadow(2, 2, "#000", 6);

    this.drawFamily();
    this.drawLedger();

    button(this, 1350, 1032, STRINGS.nextMorning, () => {
      s.campaign.send({ type: "advance" });
      s.route(this);
    }, { fontSize: "34px" });
    addSettings(this, 1860, 60, () => this.scene.restart());

    const request = state.evening?.request;
    if (request && !state.evening!.requestAnswered) this.showRequest();
    if (data.reply) {
      const text = this.add
        .text(460, 120, STRINGS.quote(data.reply), bodyText({ fontSize: "28px", backgroundColor: "#000000b0", padding: { x: 16, y: 10 }, wordWrap: { width: 700 } }))
        .setOrigin(0.5, 0)
        .setDepth(90);
      this.time.delayedCall(5000, () => text.destroy());
    }
  }

  private drawFamily() {
    const { family, bibiIll } = session().campaign.state;
    for (const { id, x } of FIGURES) {
      const m: FamilyMember = family[id];
      const figure = this.add.image(x, 700, figureTexture(id, m, bibiIll)).setOrigin(0.5, 1);
      if (figure.width > 400) figure.setScale(0.6);
      this.add
        .text(x, 712, STRINGS.family[id], bodyText({ fontSize: "28px", backgroundColor: "#1a1008b8", padding: { x: 12, y: 2 } }))
        .setOrigin(0.5, 0);
      NEEDS.forEach(({ key, ok, low }, row) => {
        const level = m[key];
        if (key === "sickness" && id !== "bibi" && level === 0) return;
        const y = 790 + row * 66;
        // Icons differ in shape (whole loaf vs crumbs, flame vs smoke), not only colour.
        this.add.image(x + 80, y, level > 0 ? low : ok).setDisplaySize(52, 52);
        this.add
          .text(x + 48, y, `${STRINGS.need[key]}: ${STRINGS.needLevel[Math.min(level, 4)]}`, bodyText({ fontSize: "21px", backgroundColor: "#1a1008b8", padding: { x: 8, y: 2 } }))
          .setOrigin(1, 0.5)
          .setShadow(1, 1, "#000", 3);
      });
    }
  }

  /** The ledger art's printed grid, 1100×800 drawn at 1:1 with its top-left at LEDGER. */
  private drawLedger() {
    const s = session();
    const state = s.campaign.state;
    const evening = state.evening;
    const at = (x: number, y: number) => ({ x: LEDGER.x + x, y: LEDGER.y + y });
    this.add.image(LEDGER.x, LEDGER.y, "doc-home-ledger").setOrigin(0);

    const header = (ax: number, label: string) => {
      const p = at(ax, 186);
      this.add.text(p.x, p.y, label, bodyText({ fontSize: "22px", color: INK })).setOrigin(0.5);
    };
    header(941, STRINGS.expenses);
    header(741, STRINGS.cost);
    header(540, STRINGS.pay);
    header(331, STRINGS.income);
    header(140, STRINGS.notes);

    // What there is against what everything costs, so each bill is a choice in shahi.
    const bills = evening?.expenses ?? [];
    const need = bills.reduce((sum, e) => sum + e.cost, 0);
    const paidSoFar = bills.reduce((sum, e) => sum + (e.paidWith ? e.paidWith.clean + e.paidWith.tainted : 0), 0);
    const have = state.purse.clean + state.purse.tainted + paidSoFar;
    this.add
      .text(LEDGER.x + 550, LEDGER.y - 14, STRINGS.homeBudget(have, need), bodyText({ fontSize: "24px", color: have >= need ? "#d8f0c8" : "#ffc890", backgroundColor: "#1a1008cc", padding: { x: 14, y: 6 } }))
      .setOrigin(0.5, 1)
      .setShadow(2, 2, "#000", 5);

    // Expenses: name and what skipping it does | cost | pay toggle, one row each.
    let row = at(0, 240).y;
    for (const expense of bills) {
      this.add.text(at(1045, 0).x, row - 12, STRINGS.expense[expense.id], bodyText({ fontSize: "23px", color: INK })).setOrigin(1, 0.5);
      this.add.text(at(1045, 0).x, row + 16, STRINGS.skipEffect[expense.id], bodyText({ fontSize: "17px", color: "#8a3a20" })).setOrigin(1, 0.5);
      this.add.text(at(741, 0).x, row, STRINGS.coins(expense.cost), bodyText({ fontSize: "24px", color: INK })).setOrigin(0.5);
      const current = () => s.campaign.state.evening!.expenses.find((e) => e.id === expense.id)!;
      const toggle = button(this, at(540, 0).x, row, "", () => {
        const events = s.campaign.send({ type: "payExpense", expense: expense.id, pay: !current().paid });
        if (events[0]?.type === "actionRefused") this.cameras.main.shake(120, 0.002);
        refresh();
        updatePurse();
      }, { fontSize: "22px", padding: { x: 14, y: 6 } });
      const refresh = () => toggle.setText(current().paid ? STRINGS.paid : STRINGS.pay);
      refresh();
      row += 80;
    }

    // Income: today's wages and what is in the purse, clean and tainted apart.
    const income = at(410, 230);
    paragraph(this, income.x, income.y, STRINGS.dayWages(state.wagesToday), 160, { fontSize: "21px", color: INK });
    const purse = paragraph(this, income.x, income.y + 90, "", 160, { fontSize: "21px", color: INK });
    const updatePurse = () => purse.setText(STRINGS.purseSplit(state.purse.clean, state.purse.tainted));
    updatePurse();
    const coins = at(331, 700);
    this.add.image(coins.x, coins.y, "purse-yusuf").setDisplaySize(64, 64);
    if (state.purse.tainted > 0) this.add.image(at(140, 700).x, coins.y, "coin-shahi_tainted").setDisplaySize(56, 56);

    // Notes: the family's news, then any pocketed bribe that can still be returned.
    let y = at(0, 230).y;
    const notes = [
      ...(state.bibiIll ? [STRINGS.storyBeat.bibiFallsIll] : []),
      ...(state.flags.golnarOutOfSchool
        ? [STRINGS.storyBeat.golnarLeavesSchool]
        : state.flags.schoolMissed
          ? [STRINGS.storyBeat.golnarMissesSchool]
          : []),
      ...(state.purse.tainted > 0 ? [STRINGS.taintedNote] : []),
    ];
    for (const note of notes) {
      const text = paragraph(this, at(228, 0).x, y, note, 180, { fontSize: "18px", color: "#5a2a10" });
      y += text.height + 10;
    }
    for (const bribe of returnableBribes(state)) {
      const b = button(this, at(140, 0).x, y + 30, STRINGS.returnBribe(bribe.giver, bribe.amount), () => {
        const events = s.campaign.send({ type: "returnPocketed", caseId: bribe.caseId });
        if (events[0]?.type !== "actionRefused") b.destroy();
        updatePurse();
      }, { fontSize: "18px", padding: { x: 8, y: 4 }, wordWrap: { width: 160 } });
      y += b.height + 12;
    }
  }

  private showRequest() {
    const s = session();
    const request = s.campaign.state.evening!.request!;
    const panel = modal(this, 100);
    panel.add(this.add.image(0, 0, "bg-home-doorway").setOrigin(0).setDisplaySize(1920, 1080));
    panel.add(this.add.rectangle(1440, 470, 840, 640, 0x1a1008, 0.82));
    panel.add(this.add.image(560, 860, request.from.portrait).setOrigin(0.5, 1).setScale(1.3));
    panel.add(this.add.text(1500, 260, STRINGS.speaker(request.from.name, request.from.role), headerText({ fontSize: "40px" })).setOrigin(0.5));
    panel.add(paragraph(this, 1820, 340, STRINGS.quote(request.plea), 720, { fontSize: "32px", lineSpacing: 10 }));
    const answer = (lend: boolean) => {
      const events = s.campaign.send({ type: lend ? "lend" : "refuseLoan" });
      if (events[0]?.type === "actionRefused") return this.cameras.main.shake(120, 0.002);
      const reply = events.find((e) => e.type === "dialogue");
      this.scene.restart({ reply: reply?.type === "dialogue" ? reply.line : undefined });
    };
    panel.add(button(this, 1660, 760, STRINGS.lend(request.amount), () => answer(true), { fontSize: "32px" }));
    panel.add(button(this, 1300, 760, STRINGS.refuse, () => answer(false), { fontSize: "32px" }));
  }
}

function figureTexture(id: FamilyId, m: FamilyMember, bibiIll: boolean): string {
  const struggling = m.hunger > 0 || m.cold > 0;
  if (id === "soraya") return struggling ? "soraya_worried" : "soraya_content";
  if (id === "golnar") return m.cold > 0 ? "golnar_cold" : m.hunger > 0 ? "golnar_curious" : "golnar_content";
  return bibiIll ? "bibi-khanom_sick-bed" : struggling ? "bibi-khanom_worried" : "bibi-khanom_content";
}
