import Phaser from "phaser";
import { PRESETS, type PresetName } from "../core/presets";
import { toolsUnlockedOn } from "../core/unlocks";
import { STRINGS } from "../strings/fa";
import { openGuide } from "../view/guide";
import { session } from "../view/session";
import { HEADER_FONT } from "../view/text";
import { button, modal } from "../view/ui";

/** Title screen: continue from the start-of-day save, a new game, or the debug day-select. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super("menu");
  }

  create() {
    this.cameras.main.fadeIn(350);
    this.add.image(0, 0, "bg-title").setOrigin(0).setDisplaySize(1920, 1080);
    // The cartouche's cream interior is about 640×114 px, centred 176 px down its 1000×360 art.
    this.add.image(960, 250, "logo-cartouche");
    this.add.image(960, 250 - 180 + 176, inkTitle(this, STRINGS.title, 62));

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
    y += 110;
    // On the title screen no day is running: show the pages up to the saved day, or Day 1's basics.
    button(this, 960, y, STRINGS.guide, () => openGuide(this, toolsUnlockedOn(saved ?? 1)), { fontSize: "32px" });
    // The day-select stays for playtesters, behind ?debug in the address, off the title screen.
    if (new URLSearchParams(location.search).has("debug")) {
      button(this, 960, y + 100, STRINGS.debug, () => this.openDaySelect(), { fontSize: "28px" });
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

/**
 * Draws Nastaliq lettering onto its own texture, cropped to the ink. Nastaliq rises and falls far
 * past its line box, so only the measured ink can be centred inside a frame.
 */
function inkTitle(scene: Phaser.Scene, text: string, size: number): string {
  const key = `ink-title-${size}`;
  if (scene.textures.exists(key)) return key;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `700 ${size}px ${HEADER_FONT}`;
  probe.direction = "rtl";
  const m = probe.measureText(text);
  const pad = 4;
  const width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
  const height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;
  const canvas = scene.textures.createCanvas(key, width, height)!;
  const ctx = canvas.getContext();
  ctx.font = probe.font;
  ctx.direction = "rtl";
  ctx.fillStyle = "#2a1a10";
  ctx.fillText(text, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);
  canvas.refresh();
  return key;
}
