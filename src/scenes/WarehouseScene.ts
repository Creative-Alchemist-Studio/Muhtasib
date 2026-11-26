import Phaser from "phaser";
import { stampableVerdicts } from "../core/affordances";
import type { Verdict } from "../core/types";
import { STRINGS } from "../strings/fa";
import { session } from "../view/session";
import { bodyText, headerText } from "../view/text";
import { button, paragraph } from "../view/ui";

/**
 * A warrant's storehouse: look, then rule on the spot. P1 has no warehouse puzzle yet
 * (AssetsTODO `REVISE`), only the inspection and a direct verdict choice.
 */
export class WarehouseScene extends Phaser.Scene {
  constructor() {
    super("warehouse");
  }

  create() {
    this.cameras.main.fadeIn(350);
    const s = session();
    const id = s.campaign.state.currentCase!.id;
    const warehouse = s.content.cases[id]!.warehouse!;

    this.add.image(0, 0, warehouse.background).setOrigin(0).setDisplaySize(1920, 1080);
    this.add.rectangle(960, 150, 1300, 220, 0x000000, 0.65);
    this.add.text(960, 70, STRINGS.warehouseTitle[warehouse.kind], headerText({ fontSize: "52px" })).setOrigin(0.5);
    paragraph(this, 1560, 120, warehouse.note, 1200, { fontSize: "30px", align: "center" });

    this.add.rectangle(960, 760, 1920, 260, 0x1a1008, 0.82);
    const verdicts = stampableVerdicts(s.content, s.campaign.state);
    verdicts.forEach((verdict, i) => {
      const x = 960 + ((verdicts.length - 1) / 2 - i) * 280; // right to left
      const stamp = this.add.image(x, 730, `stamp_${verdict}`).setDisplaySize(120, 150).setInteractive({ useHandCursor: true });
      this.add
        .text(x, 815, verdict === "approve" ? STRINGS.warehouseApprove : STRINGS.verdict[verdict], bodyText({ fontSize: "28px" }))
        .setOrigin(0.5, 0)
        .setShadow(2, 2, "#000", 4);
      stamp.on("pointerup", () => this.rule(verdict));
    });
    button(this, 960, 1030, STRINGS.backToBooth, () => this.leave([]), { fontSize: "26px" });
  }

  private rule(verdict: Verdict) {
    const events = session().campaign.send({ type: "stamp", verdict });
    if (events[0]?.type === "actionRefused") return;
    this.leave(events);
  }

  private leave(events: unknown[]) {
    this.scene.stop();
    this.scene.wake("booth", { events });
  }
}
