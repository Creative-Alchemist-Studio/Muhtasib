// The gameplay guide: an optional reference the player opens from the corner. It shows only the
// pages for tools already on the desk, so it never spoils a later day.
import type Phaser from "phaser";
import type { Tool } from "../core/types";
import { STRINGS } from "../strings/fa";
import { session } from "./session";
import { bodyText, headerText } from "./text";
import { button, modal, paragraph, parchment } from "./ui";

const INK = "#2a1a10";
const SHEET = { x: 330, y: 120, width: 1260, height: 820 };
/** Pictures sit in a 2×2 grid on the sheet's left; the text runs down its right. */
const FIGURE = { columns: [700, 480], top: 330, rowHeight: 250, box: { w: 190, h: 160 } };
const TEXT = { right: SHEET.x + SHEET.width - 70, width: 640 };

/** Opens the guide with pages for the given tools (by default, those on today's desk). */
export function openGuide(scene: Phaser.Scene, tools: readonly Tool[] = session().campaign.state.unlocked.tools) {
  const pages = STRINGS.guidePages.filter((page) => !page.tool || tools.includes(page.tool));
  const panel = modal(scene, 210, () => panel.destroy());
  panel.add(parchment(scene, SHEET.x, SHEET.y, SHEET.width, SHEET.height).setInteractive());
  panel.add(scene.add.text(960, SHEET.y + 56, STRINGS.guideTitle, headerText({ fontSize: "44px", color: INK })).setOrigin(0.5));
  const body = scene.add.container(0, 0);
  const indicator = scene.add.text(960, SHEET.y + SHEET.height - 64, "", bodyText({ fontSize: "22px", color: "#7a4a10" })).setOrigin(0.5);
  panel.add([body, indicator]);

  let current = 0;
  const prev = button(scene, SHEET.x + SHEET.width - 170, SHEET.y + SHEET.height - 64, `› ${STRINGS.prevPage}`, () => show(current - 1), { fontSize: "24px" });
  const next = button(scene, SHEET.x + 170, SHEET.y + SHEET.height - 64, `${STRINGS.nextPage} ‹`, () => show(current + 1), { fontSize: "24px" });
  panel.add([prev, next, button(scene, 960, SHEET.y + SHEET.height + 40, STRINGS.close, () => panel.destroy(), { fontSize: "26px" })]);

  const show = (index: number) => {
    current = Math.max(0, Math.min(pages.length - 1, index));
    const page = pages[current]!;
    body.removeAll(true);
    body.add(scene.add.text(TEXT.right, SHEET.y + 130, page.title, bodyText({ fontSize: "34px", color: "#7a1a10", fontStyle: "bold" })).setOrigin(1, 0));
    let y = SHEET.y + 200;
    for (const line of page.lines) {
      const text = paragraph(scene, TEXT.right, y, `• ${line}`, TEXT.width, { fontSize: "26px", color: INK, lineSpacing: 8 });
      body.add(text);
      y += text.height + 18;
    }
    page.figures.forEach((figure, i) => body.add(drawFigure(scene, i, figure.key, figure.caption)));
    indicator.setText(STRINGS.guidePage(current + 1, pages.length));
    prev.setVisible(current > 0);
    next.setVisible(current < pages.length - 1);
  };
  show(0);
  return panel;
}

/** One captioned picture of the game's own art, fitted into its framed box without stretching. */
function drawFigure(scene: Phaser.Scene, index: number, key: string, caption: string) {
  const x = FIGURE.columns[index % 2]!;
  const y = FIGURE.top + Math.floor(index / 2) * FIGURE.rowHeight;
  const { w, h } = FIGURE.box;
  const frame = scene.add.rectangle(x, y, w + 20, h + 20, 0xf6e7c4, 0.9).setStrokeStyle(3, 0xb8893a);
  const image = scene.add.image(x, y, key);
  image.setScale(Math.min(w / image.width, h / image.height, 1.6));
  const label = scene.add.text(x, y + h / 2 + 18, caption, bodyText({ fontSize: "20px", color: INK })).setOrigin(0.5, 0);
  return scene.add.container(0, 0, [frame, image, label]);
}
