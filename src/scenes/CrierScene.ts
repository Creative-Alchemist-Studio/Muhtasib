import Phaser from "phaser";
import { tonightsBills } from "../core/home";
import { STRINGS } from "../strings/fa";
import { session } from "../view/session";
import { bodyText, headerText } from "../view/text";
import { addSettings, button, paragraph, parchment } from "../view/ui";

const PORTRAIT_BY_KIND = { consequence: "jarchi_gossiping", decree: "jarchi_proclaiming", news: "jarchi_laughing" } as const;

/** The morning: the Jarchi reads yesterday's consequences, the news and new decrees, one line at a time. */
export class CrierScene extends Phaser.Scene {
  constructor() {
    super("crier");
  }

  create() {
    this.cameras.main.fadeIn(350);
    const s = session();
    s.save();
    const { day, morning } = s.campaign.state;
    const lines = morning?.lines ?? [];

    this.add.image(0, 0, "bg-crier-square").setOrigin(0).setDisplaySize(1920, 1080);
    this.add.image(0, 1080, "crowd-crier_autumn").setOrigin(0, 1);
    const jarchi = this.add.image(480, 1060, "jarchi_proclaiming").setOrigin(0.5, 1).setScale(0.95);
    this.add.text(1560, 70, STRINGS.crierTitle(day), headerText({ fontSize: "56px" })).setOrigin(0.5, 0).setShadow(2, 2, "#000", 6);

    // The announcement on a parchment sheet that fits it, with the buttons just below.
    const sheetTop = 250;
    const sheet = parchment(this, 830, sheetTop, 940, 300);
    const kind = this.add.text(1730, sheetTop + 34, "", bodyText({ fontSize: "26px", color: "#8a3a10" })).setOrigin(1, 0);
    const text = paragraph(this, 1730, sheetTop + 84, "", 840, { fontSize: "36px", color: "#2a1a10", lineSpacing: 12 });
    const note = this.add.text(1730, 0, "", bodyText({ fontSize: "24px", color: "#2a6a20" })).setOrigin(1, 0);

    let index = -1;
    const nextButton = button(this, 1300, 860, STRINGS.next, () => show(index + 1));
    const toBooth = button(this, 1300, 860, STRINGS.toBooth, () => {
      s.campaign.send({ type: "advance" });
      s.route(this);
    }, { fontSize: "36px" }).setVisible(false);

    const show = (i: number) => {
      index = i;
      const entry = lines[i];
      const last = i >= lines.length - 1;
      nextButton.setVisible(!last);
      toBooth.setVisible(last);
      if (!entry) return;
      kind.setText(STRINGS.crierKind[entry.kind]);
      text.setText(STRINGS.quote(entry.line));
      note.setText(entry.kind === "decree" ? STRINGS.decreeAdded : "");
      const bottom = text.y + text.height + (note.text ? 56 : 24);
      note.setY(text.y + text.height + 14);
      sheet.setSize(940, bottom - sheetTop + 26);
      nextButton.setY(bottom + 80);
      toBooth.setY(bottom + 80);
      jarchi.setTexture(PORTRAIT_BY_KIND[entry.kind]);
      this.tweens.add({ targets: jarchi, y: { from: 1075, to: 1060 }, duration: 260, ease: "Sine.Out" });
    };
    show(0);

    // The day's stakes in shahi, before the booth opens.
    const need = tonightsBills(s.campaign.state).reduce((sum, bill) => sum + bill.cost, 0);
    const { clean, tainted } = s.campaign.state.purse;
    this.add
      .text(1740, 1000, STRINGS.moneyPicture(clean + tainted, need), bodyText({ fontSize: "26px", color: "#ffe6a8", backgroundColor: "#000000b0", padding: { x: 14, y: 8 } }))
      .setOrigin(1, 0.5);

    addSettings(this, 1860, 60, () => this.scene.restart());
  }
}
