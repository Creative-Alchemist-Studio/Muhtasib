import Phaser from "phaser";
import { tonightsBills } from "../core/home";
import { TUNING } from "../core/tuning";
import { STRINGS, faNum } from "../strings/fa";
import { session } from "../view/session";
import { bodyText, headerText } from "../view/text";
import { button, paragraph } from "../view/ui";

/** What each prologue page shows behind its text, in the order of STRINGS.prologue. */
const PAGES: { background: string; figures: { key: string; x: number; scale?: number }[] }[] = [
  { background: "bg-title", figures: [] },
  {
    background: "bg-home_act1",
    figures: [
      { key: "soraya_content", x: 1380 },
      { key: "golnar_content", x: 1060 },
      { key: "bibi-khanom_worried", x: 760 },
    ],
  },
  { background: "bg-home_act1", figures: [{ key: "yusuf_home", x: 960 }] },
  { background: "bg-act1_the-scale", figures: [] },
];

/** Who Yusuf is, who he looks after, and what a night at home costs: shown once, before Day 1. */
export class PrologueScene extends Phaser.Scene {
  constructor() {
    super("prologue");
  }

  create() {
    this.cameras.main.fadeIn(400);
    // The new game has begun Day 1, so its bills are exactly what the first night will ask.
    const nightly = tonightsBills(session().campaign.state).reduce((sum, bill) => sum + bill.cost, 0);
    const pages = STRINGS.prologue.map((page) => ({
      ...page,
      text: page.text.replace("{wage}", faNum(TUNING.wagePerCorrectVerdict)).replace("{need}", faNum(nightly)),
    }));

    const background = this.add.image(0, 0, "bg-title").setOrigin(0).setDisplaySize(1920, 1080);
    const figures = this.add.container(0, 0);
    this.add.rectangle(960, 900, 1920, 360, 0x0d0804, 0.86);
    const title = this.add.text(960, 770, "", headerText({ fontSize: "52px" })).setOrigin(0.5);
    const text = paragraph(this, 1560, 830, "", 1200, { fontSize: "30px", lineSpacing: 10 });

    let index = 0;
    const next = button(this, 760, 1030, STRINGS.prologueNext, () => show(index + 1), { fontSize: "30px" });
    const begin = button(this, 760, 1030, STRINGS.prologueBegin, () => this.finish(), { fontSize: "30px" });
    button(this, 1700, 1030, STRINGS.prologueSkip, () => this.finish(), { fontSize: "22px" });

    const show = (i: number) => {
      index = i;
      const page = pages[i]!;
      const look = PAGES[i]!;
      background.setTexture(look.background).setDisplaySize(1920, 1080);
      figures.removeAll(true);
      for (const figure of look.figures) {
        figures.add(this.add.image(figure.x, 720, figure.key).setOrigin(0.5, 1).setScale(figure.scale ?? 1.15));
      }
      title.setText(page.title);
      text.setText(page.text);
      next.setVisible(i < pages.length - 1);
      begin.setVisible(i === pages.length - 1);
      this.tweens.add({ targets: [figures, text], alpha: { from: 0, to: 1 }, duration: 500 });
    };
    show(0);
  }

  private finish() {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once("camerafadeoutcomplete", () => session().route(this));
  }
}
