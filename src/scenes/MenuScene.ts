import Phaser from "phaser";
import { PRESETS, type PresetName } from "../core/presets";
import { STRINGS } from "../strings/fa";
import { session } from "../view/session";
import { headerText } from "../view/text";
import { button, modal } from "../view/ui";

/** Title screen: continue from the start-of-day save, a new game, or the debug day-select. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super("menu");
  }

  create() {
    this.cameras.main.fadeIn(350);
    this.add.image(0, 0, "bg-title").setOrigin(0).setDisplaySize(1920, 1080);
    this.add.image(960, 260, "logo-cartouche").setDisplaySize(800, 288);
    this.add.text(960, 250, STRINGS.title, headerText({ fontSize: "96px", color: "#2a1a10" })).setOrigin(0.5);

    const s = session();
    const saved = s.savedDay();
    let y = 560;
    if (saved !== null) {
      button(this, 960, y, STRINGS.continueGame(saved), () => s.resume() && s.route(this), { fontSize: "38px" });
      y += 110;
    }
    button(this, 960, y, STRINGS.newGame, () => {
      s.newGame();
      this.scene.start("prologue");
    }, { fontSize: "38px" });
    // The day-select stays for playtesters, behind ?debug in the address, off the title screen.
    if (new URLSearchParams(location.search).has("debug")) {
      button(this, 960, y + 110, STRINGS.debug, () => this.openDaySelect(), { fontSize: "28px" });
    }
  }

  private openDaySelect() {
    const panel = modal(this, 100, () => panel.destroy());
    let preset: PresetName = "fresh";
    const presetButtons = (Object.keys(PRESETS) as PresetName[]).map((name, i) => {
      const b = button(this, 1440 - i * 240, 380, STRINGS.debugPreset[name] ?? name, () => {
        preset = name;
        presetButtons.forEach((other, j) => other.setAlpha(j === i ? 1 : 0.55));
      });
      b.setAlpha(i === 0 ? 1 : 0.55);
      return b;
    });
    panel.add(presetButtons);
    for (let day = 1; day <= 10; day++) {
      const col = (day - 1) % 5;
      const row = Math.floor((day - 1) / 5);
      panel.add(
        button(this, 1440 - col * 240, 540 + row * 130, STRINGS.debugDay(day), () => {
          session().debugStart(day, preset);
          session().route(this);
        }),
      );
    }
  }
}
