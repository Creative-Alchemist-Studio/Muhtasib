import Phaser from "phaser";
import { STRINGS } from "../strings/fa";
import { session } from "../view/session";
import { headerText } from "../view/text";
import { button, paragraph } from "../view/ui";

const ART = { dismissed: "ending-6_dismissed", "empty-table": "ending-5_empty-table", "act1-end": "bg-act1_the-scale" } as const;

/** Dismissed, The Empty Table, or the End of Act I. */
export class EndingScene extends Phaser.Scene {
  constructor() {
    super("ending");
  }

  create() {
    this.cameras.main.fadeIn(350);
    const s = session();
    const { ending, hidden, citations } = s.campaign.state;
    const kind = ending ?? "act1-end";
    s.clearSave();

    this.add.image(0, 0, ART[kind]).setOrigin(0).setDisplaySize(1920, 1080);
    this.add.rectangle(960, 900, 1920, 360, 0x000000, 0.7);
    this.add.text(960, 760, STRINGS.ending[kind].title, headerText({ fontSize: "64px" })).setOrigin(0.5);
    paragraph(this, 1460, 830, STRINGS.ending[kind].text, 1000, { fontSize: "32px", align: "center" });
    this.add
      .text(960, 960, STRINGS.endingStats(hidden.accuracy, citations), headerText({ fontSize: "26px", fontFamily: "Vazirmatn" }))
      .setOrigin(0.5);
    button(this, 960, 1030, STRINGS.toMenu, () => this.scene.start("menu"));
  }
}
