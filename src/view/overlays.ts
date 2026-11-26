// Full-size reading views over the desk. In compare mode their parts become selectable evidence.
import type Phaser from "phaser";
import type { Content, DeskItem, RuleTopic } from "../core/types";
import { STRINGS } from "../strings/fa";
import { bodyText, headerText } from "./text";
import { button, modal, paragraph } from "./ui";

const INK = "#2a1a10";
const DEPTH = 150;

export interface EvidencePicker {
  /** True while compare mode is waiting for evidence. */
  active: boolean;
  pick(id: string, label: string): void;
}

/** Makes a text object selectable as evidence while compare mode is on, marked so the player sees it. */
function selectable(text: Phaser.GameObjects.Text, picker: EvidencePicker, id: string, label: string) {
  if (!picker.active) return;
  text.setBackgroundColor(PICKABLE).setInteractive({ useHandCursor: true });
  text.on("pointerover", () => text.setBackgroundColor(PICKABLE_HOVER));
  text.on("pointerout", () => text.setBackgroundColor(PICKABLE));
  text.on("pointerup", () => picker.pick(id, label));
}

const PICKABLE = "#ffe98acc";
const PICKABLE_HOVER = "#ffc94a";

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Where each parchment's cartouche, writing area, margin and seal circles are, as fractions of the art. */
interface DocLayout {
  heading: { x: number; y: number };
  body: Box;
  margin?: Box;
  seal: { x: number; y: number };
}

const LOAN_DEED: DocLayout = {
  heading: { x: 0.43, y: 0.165 },
  body: { x0: 0.13, x1: 0.72, y0: 0.25, y1: 0.75 },
  margin: { x0: 0.752, x1: 0.884, y0: 0.12, y1: 0.88 },
  seal: { x: 0.297, y: 0.83 },
};

const DOC_LAYOUTS: Record<string, DocLayout> = {
  "doc-loan-deed": LOAN_DEED,
  "doc-loan-deed_samad": {
    heading: { x: 0.4, y: 0.12 },
    body: { x0: 0.12, x1: 0.74, y0: 0.22, y1: 0.8 },
    margin: { x0: 0.8, x1: 0.91, y0: 0.18, y1: 0.84 },
    seal: { x: 0.53, y: 0.88 },
  },
  "doc-sale-deed": {
    heading: { x: 0.49, y: 0.14 },
    body: { x0: 0.1, x1: 0.82, y0: 0.24, y1: 0.8 },
    margin: { x0: 0.87, x1: 0.95, y0: 0.22, y1: 0.82 },
    seal: { x: 0.4, y: 0.9 },
  },
  "doc-exchange-deed": {
    heading: { x: 0.44, y: 0.17 },
    body: { x0: 0.13, x1: 0.74, y0: 0.27, y1: 0.8 },
    margin: { x0: 0.79, x1: 0.9, y0: 0.24, y1: 0.84 },
    seal: { x: 0.44, y: 0.87 },
  },
  warrant: { heading: { x: 0.5, y: 0.2 }, body: { x0: 0.17, x1: 0.83, y0: 0.32, y1: 0.62 }, seal: { x: 0.27, y: 0.67 } },
  "doc-receipt": { heading: { x: 0.5, y: 0.14 }, body: { x0: 0.1, x1: 0.9, y0: 0.24, y1: 0.68 }, seal: { x: 0.53, y: 0.8 } },
  "doc-race-notice": {
    heading: { x: 0.45, y: 0.2 },
    body: { x0: 0.17, x1: 0.7, y0: 0.32, y1: 0.8 },
    margin: { x0: 0.74, x1: 0.84, y0: 0.3, y1: 0.8 },
    seal: { x: 0.5, y: 0.88 },
  },
  "doc-lottery-ticket": { heading: { x: 0.43, y: 0.25 }, body: { x0: 0.08, x1: 0.78, y0: 0.4, y1: 0.85 }, seal: { x: 0.87, y: 0.5 } },
};

/**
 * A document at reading size. Text is set here, never baked into the art; margin clauses run
 * down the parchment's narrow right margin in a smaller (but still readable) size.
 */
export function openDocument(
  scene: Phaser.Scene,
  item: DeskItem,
  picker: EvidencePicker,
  extra?: { label: string; onClick: () => void },
) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  const layout = DOC_LAYOUTS[item.texture] ?? LOAN_DEED;
  const art = scene.add.image(960, 520, item.texture).setInteractive();
  art.setScale(Math.min(990 / art.height, 1100 / art.width, 2.2));
  panel.add(art);
  const w = art.displayWidth;
  const h = art.displayHeight;
  const at = (fx: number, fy: number) => ({ x: 960 - w / 2 + fx * w, y: 520 - h / 2 + fy * h });
  const fontScale = Math.min(1, w / 640);

  const heading = at(layout.heading.x, layout.heading.y);
  panel.add(
    scene.add
      .text(heading.x, heading.y, item.heading ?? item.label, headerText({ fontSize: `${Math.round(36 * fontScale)}px`, color: INK }))
      .setOrigin(0.5),
  );
  const body = at(layout.body.x1, layout.body.y0);
  const bodyWidth = (layout.body.x1 - layout.body.x0) * w;
  let y = body.y;
  const write = (line: string, evidence?: { id: string; label: string }) => {
    const text = paragraph(scene, body.x, y, line, bodyWidth, { fontSize: `${Math.round(25 * fontScale)}px`, color: INK });
    if (evidence) selectable(text, picker, evidence.id, evidence.label);
    panel.add(text);
    y += text.height + 8;
  };
  for (const line of item.lines ?? []) write(line);

  const margin = layout.margin;
  let marginRow = 0;
  for (const clause of item.clauses ?? []) {
    const evidence = { id: `${item.id}#${clause.id}`, label: `${item.label}: ${clause.text}` };
    if (!clause.margin || !margin) {
      write(clause.text, evidence);
      continue;
    }
    // Marginalia run turned along the narrow margin, as hashiye were written; a tap shows them large.
    const top = at(margin.x0, margin.y0);
    const bottom = at(margin.x1, margin.y1);
    const column = bottom.y - top.y;
    const text = scene.add
      .text(top.x + 6 + marginRow * 34, top.y, clause.text, bodyText({ fontSize: "21px", color: "#5a2a10", padding: { x: 0, y: 8 }, wordWrap: { width: column, useAdvancedWrap: true } }))
      .setOrigin(1, 0)
      .setAngle(-90);
    marginRow += Math.ceil(text.height / 34);
    if (picker.active) selectable(text, picker, evidence.id, evidence.label);
    else {
      text.setInteractive({ useHandCursor: true }).on("pointerup", () => {
        const callout = paragraph(scene, 1890, 420, clause.text, 330, { fontSize: "28px", backgroundColor: "#f7e3b5", color: INK, padding: { x: 14, y: 12 } });
        panel.add(callout);
      });
    }
    panel.add(text);
  }
  if (item.seal) {
    const seal = at(layout.seal.x, layout.seal.y);
    const key = `seal-${item.seal.guild}${item.seal.forged ? "_forged" : ""}`;
    panel.add(scene.add.image(seal.x, seal.y, key).setDisplaySize(100, 100).setAlpha(0.9));
  }
  if (picker.active) panel.add(button(scene, 960, 1045, `${STRINGS.compare}: ${item.label}`, () => picker.pick(item.id, item.label), { fontSize: "24px" }));
  else if (extra) panel.add(button(scene, 960, 1045, extra.label, extra.onClick, { fontSize: "28px" }));
  panel.add(button(scene, 1640, 1045, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}

const TAB_TINT: Record<RuleTopic, number> = {
  verdicts: 0xf0a8a0,
  general: 0xd8cfb8,
  weights: 0x8fb3e0,
  adulteration: 0xf0c060,
  loans: 0xe08a6a,
  exchange: 0x9fd08a,
  contests: 0xc79ad8,
  sales: 0xe0b48a,
  bribes: 0xa0a0a0,
  hoarding: 0xd8b060,
};

/** Page areas of the 1200×800 open-book spreads, in screen coordinates with the book centred. */
const SPREAD = {
  rulebook: { right: { x0: 1018, x1: 1345, y0: 340 }, left: { x0: 584, x1: 912, y0: 340 }, y1: 755, cartouche: { right: 1170, left: 740, y: 300 } },
  ledger: { right: { x0: 1000, x1: 1395 }, left: { x0: 535, x1: 945 }, y0: 300, y1: 780 },
  notebook: { right: { x0: 975, x1: 1400 }, left: { x0: 525, x1: 930 }, y0: 250, y1: 780 },
};

/** The Daftar-e Ahkam: only unlocked pages, grouped into topic tabs. Right page first, then left. */
export function openRulebook(scene: Phaser.Scene, content: Content, unlocked: readonly string[], picker: EvidencePicker) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  const book = SPREAD.rulebook;
  panel.add(scene.add.image(960, 540, "rulebook_open").setInteractive());
  panel.add(scene.add.text(book.cartouche.left, book.cartouche.y, STRINGS.rulebook, headerText({ fontSize: "28px", color: INK, padding: { top: 14, bottom: 10 } })).setOrigin(0.5));
  const rules = unlocked.map((id) => content.rules[id]!).filter(Boolean);
  const topics = [...new Set(rules.map((r) => r.topic))];
  const page = scene.add.container(0, 0);
  panel.add(page);

  // A topic fills the right page, then the left, then turns to further spreads.
  const show = (topic: RuleTopic, spread = 0) => {
    page.removeAll(true);
    page.add(scene.add.text(book.cartouche.right, book.cartouche.y, STRINGS.topic[topic], bodyText({ fontSize: "24px", color: INK })).setOrigin(0.5));
    const sides = [book.right, book.left];
    let pageIndex = 0;
    let y = book.right.y0;
    for (const rule of rules.filter((r) => r.topic === topic)) {
      const side = sides[pageIndex % 2]!;
      const text = paragraph(scene, side.x1, y, rule.text, side.x1 - side.x0, { fontSize: "23px", color: INK, lineSpacing: 6 });
      if (y + text.height > book.y1 && y > side.y0) {
        pageIndex += 1;
        y = book.right.y0;
        const next = sides[pageIndex % 2]!;
        text.setPosition(next.x1, y).setWordWrapWidth(next.x1 - next.x0);
      }
      text.setVisible(Math.floor(pageIndex / 2) === spread);
      selectable(text, picker, `rule:${rule.id}`, rule.text);
      page.add(text);
      y += text.height + 22;
    }
    const spreads = Math.floor(pageIndex / 2) + 1;
    // Right to left: the next spread lies under the left-hand corner.
    if (spread < spreads - 1) page.add(button(scene, 620, 770, `${STRINGS.nextPage} ‹`, () => show(topic, spread + 1), { fontSize: "22px" }));
    if (spread > 0) page.add(button(scene, 1300, 770, `› ${STRINGS.prevPage}`, () => show(topic, spread - 1), { fontSize: "22px" }));
  };

  // The tab art is a thin strip (x 5–116, y 14–41 of its 120×60 canvas), 9-sliced to read clearly.
  const texture = scene.textures.get("rulebook-tab");
  if (!texture.has("strip")) texture.add("strip", 0, 5, 14, 111, 28);
  const tabs = topics.map((topic, i) => {
    const y = 210 + i * 62;
    const tab = scene.add.nineslice(1640, y, "rulebook-tab", "strip", 210, 54, 18, 18, 9, 9).setTint(TAB_TINT[topic]);
    tab.setInteractive({ useHandCursor: true }).on("pointerup", () => select(topic));
    const label = scene.add.text(1650, y, STRINGS.topic[topic], bodyText({ fontSize: "22px", color: INK })).setOrigin(0.5);
    panel.add([tab, label]);
    return { topic, tab, label };
  });
  // The open topic's tab stands out further from the book and its label is bold.
  const select = (topic: RuleTopic) => {
    for (const t of tabs) {
      const open = t.topic === topic;
      t.tab.setX(open ? 1660 : 1640);
      t.label.setX(open ? 1670 : 1650).setFontStyle(open ? "bold" : "normal");
    }
    show(topic);
  };
  if (topics[0]) select(topics[0]);
  panel.add(button(scene, 960, 1000, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}

export const REGISTRY_GUILDS = ["guild-spice", "guild-cloth", "guild-grain", "guild-copper", "guild-dairy", "muhtasib", "qadi", "palace", "samad"];
/** Centres of the registry's twelve ruled boxes in reading order: right page, then left; rows right to left. */
const REGISTRY_CELLS = [
  [1275, 1105],
  [823, 650],
].flatMap((columns) => [363, 530, 697].flatMap((y) => columns.map((x) => ({ x, y }))));

/** The guilds' genuine seals, to set beside a document's seal. */
export function openRegistry(scene: Phaser.Scene, picker: EvidencePicker) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  panel.add(scene.add.image(960, 540, "seal-registry_open").setInteractive());
  panel.add(scene.add.text(960, 110, STRINGS.registry, headerText({ fontSize: "40px" })).setOrigin(0.5).setShadow(2, 2, "#000", 4));
  REGISTRY_GUILDS.forEach((guild, i) => {
    const { x, y } = REGISTRY_CELLS[i]!;
    const seal = scene.add.image(x, y - 14, `seal-${guild}`).setDisplaySize(112, 112);
    const name = STRINGS.sealName[guild] ?? guild;
    const label = scene.add.text(x, y + 46, name, bodyText({ fontSize: "19px", color: INK })).setOrigin(0.5, 0);
    panel.add([seal, label]);
    if (picker.active) {
      seal.setInteractive({ useHandCursor: true }).on("pointerup", () => picker.pick(`registry:${guild}`, `${STRINGS.registry}: ${name}`));
      selectable(label, picker, `registry:${guild}`, `${STRINGS.registry}: ${name}`);
    }
  });
  panel.add(button(scene, 960, 1000, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}

/** Names from every contract seen so far, and the cases they appear in. */
export function openLedger(
  scene: Phaser.Scene,
  content: Content,
  names: readonly { id: string; name: string; cases: readonly string[] }[],
  picker: EvidencePicker,
) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  const book = SPREAD.ledger;
  panel.add(scene.add.image(960, 540, "debtors-ledger_open").setInteractive());
  panel.add(scene.add.text(960, 110, STRINGS.ledger, headerText({ fontSize: "40px" })).setOrigin(0.5).setShadow(2, 2, "#000", 4));
  if (names.length === 0) panel.add(scene.add.text(book.right.x1, book.y0, STRINGS.ledgerEmpty, bodyText({ color: INK })).setOrigin(1, 0));
  let side = book.right;
  let y = book.y0;
  for (const entry of names) {
    const titles = entry.cases.map((id) => content.cases[id]?.title ?? id);
    let text = paragraph(scene, side.x1, y, `${entry.name} — ${STRINGS.ledgerCases(titles)}`, side.x1 - side.x0, { fontSize: "21px", color: INK });
    if (y + text.height > book.y1 && side === book.right) {
      text.destroy();
      side = book.left;
      y = book.y0;
      text = paragraph(scene, side.x1, y, `${entry.name} — ${STRINGS.ledgerCases(titles)}`, side.x1 - side.x0, { fontSize: "21px", color: INK });
    }
    selectable(text, picker, `ledger:${entry.id}`, `${STRINGS.ledger}: ${entry.name}`);
    panel.add(text);
    y += text.height + 14;
  }
  panel.add(button(scene, 960, 1000, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}

/** Mirza Hasan's notes: the first half on the right page, the rest on the left. */
export function openNotebook(scene: Phaser.Scene, pages: readonly string[]) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  const book = SPREAD.notebook;
  panel.add(scene.add.image(960, 540, "notebook_open").setInteractive());
  panel.add(scene.add.text(960, 110, STRINGS.notebookTitle, headerText({ fontSize: "40px" })).setOrigin(0.5).setShadow(2, 2, "#000", 4));
  const half = Math.ceil(pages.length / 2);
  [pages.slice(0, half), pages.slice(half)].forEach((notes, i) => {
    const side = i === 0 ? book.right : book.left;
    let y = book.y0 + 20;
    for (const note of notes) {
      const text = paragraph(scene, side.x1 - 20, y, note, side.x1 - side.x0 - 40, { fontSize: "25px", color: "#3a2010", lineSpacing: 8 });
      panel.add(text);
      y += text.height + 30;
    }
  });
  panel.add(button(scene, 960, 1000, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}

/** The magnifier's lens: a code-masked circle showing the close-up, with a note when there is one. */
export function openLens(scene: Phaser.Scene, texture: string, note: string | null) {
  const panel = modal(scene, DEPTH, () => panel.destroy());
  const radius = 260;
  const detail = scene.add.image(820, 520, texture);
  detail.setScale((radius * 2.2) / Math.max(detail.width, detail.height));
  const shape = scene.make.graphics({}, false).fillCircle(820, 520, radius);
  detail.setMask(shape.createGeometryMask());
  panel.add(detail);
  panel.add(scene.add.circle(820, 520, radius).setStrokeStyle(14, 0xb8893a));
  panel.add(paragraph(scene, 1700, 420, note ?? STRINGS.magnifierNothing, 560, { fontSize: "30px" }));
  panel.add(button(scene, 1420, 900, STRINGS.close, () => panel.destroy(), { fontSize: "24px" }));
  return panel;
}
