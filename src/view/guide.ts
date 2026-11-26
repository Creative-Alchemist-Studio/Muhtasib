// The gameplay guide: an optional reference the player opens from the corner. It shows only the
// pages for tools already on the desk, so it never spoils a later day.
import type Phaser from "phaser";
import { STRINGS } from "../strings/fa";
import { session } from "./session";
import { bodyText, headerText } from "./text";
import { button, modal, paragraph, parchment } from "./ui";

const INK = "#2a1a10";
const SHEET = { x: 330, y: 120, width: 1260, height: 820 };

export function openGuide(scene: Phaser.Scene) {
  const tools = session().campaign.state.unlocked.tools;
  const pages = STRINGS.guidePages.filter((page) => !page.tool || tools.includes(page.tool));
  const panel = modal(scene, 210, () => panel.destroy());
  const right = SHEET.x + SHEET.width - 70;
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
    body.add(scene.add.text(right, SHEET.y + 130, page.title, bodyText({ fontSize: "34px", color: "#7a1a10", fontStyle: "bold" })).setOrigin(1, 0));
    let y = SHEET.y + 200;
    for (const line of page.lines) {
      const text = paragraph(scene, right, y, `• ${line}`, SHEET.width - 140, { fontSize: "27px", color: INK, lineSpacing: 8 });
      body.add(text);
      y += text.height + 18;
    }
    indicator.setText(STRINGS.guidePage(current + 1, pages.length));
    prev.setVisible(current > 0);
    next.setVisible(current < pages.length - 1);
  };
  show(0);
  return panel;
}
