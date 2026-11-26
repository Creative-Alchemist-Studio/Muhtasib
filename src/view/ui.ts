// Small shared widgets: buttons, modal panels and the settings overlay.
import Phaser from "phaser";
import { STRINGS } from "../strings/fa";
import { openGuide } from "./guide";
import { session } from "./session";
import { TEXT_SCALES, bodyText, headerText, setTextScale, textScale } from "./text";

type Style = Phaser.Types.GameObjects.Text.TextStyle;

/**
 * The lapis plaque (`ui-button_normal`, 360×100) is drawn small inside its canvas: the plaque
 * spans x 56–304, y 18–82, with the blue band from y 35 to 62. A trimmed frame of that region
 * is 9-sliced so the ornamented ends and gold rim keep their shape while the band grows.
 */
const PLAQUE = { frame: { x: 56, y: 18, w: 248, h: 64 }, end: 50, rim: 17, corner: 1.15 };

function plaqueFrame(scene: Phaser.Scene): string {
  const texture = scene.textures.get("ui-button_normal");
  if (!texture.has("plaque")) {
    const { x, y, w, h } = PLAQUE.frame;
    texture.add("plaque", 0, x, y, w, h);
  }
  return "plaque";
}

/** A lapis plaque (the UI kit's `ui-button_normal`) that grows to fit its label: buttons and nameplates. */
export class Plaque extends Phaser.GameObjects.Container {
  protected readonly plaque: Phaser.GameObjects.NineSlice;
  private readonly label: Phaser.GameObjects.Text;
  private readonly padX: number;
  private readonly padY: number;

  constructor(scene: Phaser.Scene, x: number, y: number, text: string, style: Style = {}) {
    super(scene, x, y);
    const pad = typeof style.padding === "object" ? style.padding : {};
    this.padX = pad.x ?? pad.left ?? 16;
    this.padY = Math.min(pad.y ?? pad.top ?? 6, 8);
    const { padding: _padding, backgroundColor: _background, ...rest } = style;
    this.label = scene.add.text(0, 0, text, bodyText({ fontSize: "30px", color: "#fff4dc", ...rest })).setOrigin(0.5);
    this.label.setShadow(1, 1, "#0a1030", 3);
    const { w, h } = PLAQUE.frame;
    this.plaque = scene.add.nineslice(0, 0, "ui-button_normal", plaqueFrame(scene), w, h, PLAQUE.end, PLAQUE.end, PLAQUE.rim, PLAQUE.rim);
    this.add([this.plaque, this.label]);
    this.fit();
    scene.add.existing(this);
  }

  setText(text: string): this {
    this.label.setText(text);
    return this.fit();
  }

  /** Re-tints the lapis (e.g. copper for something that is not the muhtasib's own); none restores it. */
  setPlaqueTint(tint?: number): this {
    if (tint === undefined) this.plaque.clearTint();
    else this.plaque.setTint(tint);
    return this;
  }

  /** Sizes the plaque so the label sits on the blue band; the ends and rim keep a fixed scale. */
  protected fit(): this {
    const k = PLAQUE.corner;
    const bandHeight = this.label.height + this.padY * 2;
    const bandWidth = this.label.width + this.padX * 2;
    const width = PLAQUE.end * 2 + bandWidth / k;
    const height = PLAQUE.rim * 2 + bandHeight / k;
    this.plaque.setSize(width, height).setScale(k);
    this.setSize(width * k, height * k);
    return this;
  }
}

/** A lapis plaque button. Works the same with mouse and touch. */
export class Button extends Plaque {
  constructor(scene: Phaser.Scene, x: number, y: number, text: string, onClick: () => void, style: Style = {}) {
    super(scene, x, y, text, style);
    this.on("pointerover", () => this.plaque.setTint(0xd8e8ff));
    this.on("pointerout", () => this.plaque.clearTint());
    this.on("pointerdown", () => this.plaque.setTint(0x9ab0d8));
    this.on("pointerup", (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      this.plaque.clearTint();
      onClick();
    });
  }

  /** Re-sizing also resets the hit area to the new plaque. */
  protected override fit(): this {
    super.fit();
    this.removeInteractive();
    this.setInteractive({ useHandCursor: true });
    return this;
  }
}

export function button(scene: Phaser.Scene, x: number, y: number, label: string, onClick: () => void, style: Style = {}): Button {
  return new Button(scene, x, y, label, onClick, style);
}

/**
 * A parchment panel (the UI kit's `ui-panel-parchment`), top-left at (x, y). The sheet is drawn
 * inset in its 512 canvas (about x 44–468, y 40–472), so a trimmed frame of it is 9-sliced.
 */
export function parchment(scene: Phaser.Scene, x: number, y: number, width: number, height: number) {
  const texture = scene.textures.get("ui-panel-parchment");
  if (!texture.has("sheet")) texture.add("sheet", 0, 44, 40, 424, 432);
  return scene.add.nineslice(x, y, "ui-panel-parchment", "sheet", width, height, 30, 30, 30, 30).setOrigin(0);
}

/** A dimmed full-screen layer that swallows input, with a container on top. */
export function modal(scene: Phaser.Scene, depth: number, onBackdrop?: () => void): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0).setDepth(depth);
  const backdrop = scene.add.rectangle(960, 540, 1920, 1080, 0x000000, 0.65).setInteractive();
  if (onBackdrop) backdrop.on("pointerup", onBackdrop);
  container.add(backdrop);
  return container;
}

/**
 * The corner buttons, in the same top-right place in every scene: Settings (time pressure, text
 * size) and the Guide beside it. Labelled plaques: the kit's rosette icon alone did not read as
 * "settings".
 */
export function addCornerButtons(scene: Phaser.Scene, onTextSize: () => void) {
  const style = { fontSize: "20px", padding: { x: 12, y: 4 } };
  const settings = button(scene, 0, 34, STRINGS.settings, () => openSettings(scene, onTextSize), style);
  settings.setX(1900 - settings.width / 2).setDepth(80);
  const guide = button(scene, 0, 34, STRINGS.guide, () => openGuide(scene), style);
  guide.setX(settings.x - settings.width / 2 - 10 - guide.width / 2).setDepth(80);
}

function openSettings(scene: Phaser.Scene, onTextSize: () => void) {
  const panel = modal(scene, 200, () => panel.destroy());
  panel.add(scene.add.image(960, 540, "menu-panel").setScale(0.8).setInteractive());
  panel.add(scene.add.text(960, 330, STRINGS.settings, headerText({ fontSize: "44px", color: "#2a1a10" })).setOrigin(0.5));

  const campaign = session().campaign;
  const pressure = button(scene, 960, 450, STRINGS.timePressure(campaign.state.timePressure), () => {
    campaign.send({ type: "setTimePressure", on: !campaign.state.timePressure });
    pressure.setText(STRINGS.timePressure(campaign.state.timePressure));
  });
  const size = scene.add.text(960, 545, STRINGS.textSize(textScale), bodyText({ fontSize: "30px", color: "#2a1a10" })).setOrigin(0.5);
  const step = (dir: number) => {
    const i = Phaser.Math.Clamp(TEXT_SCALES.indexOf(textScale) + dir, 0, TEXT_SCALES.length - 1);
    setTextScale(TEXT_SCALES[i]!);
    panel.destroy();
    onTextSize();
  };
  panel.add([
    pressure,
    size,
    button(scene, 850, 635, STRINGS.smaller, () => step(-1)),
    button(scene, 1070, 635, STRINGS.larger, () => step(1)),
    button(scene, 960, 745, STRINGS.close, () => panel.destroy()),
  ]);
}

/** A fixed-width block of right-to-left body text whose top-right corner sits at (x, y). */
export function paragraph(scene: Phaser.Scene, x: number, y: number, text: string, width: number, style: Style = {}) {
  return scene.add
    .text(x, y, text, bodyText({ wordWrap: { width, useAdvancedWrap: true }, ...style }))
    .setOrigin(1, 0);
}
