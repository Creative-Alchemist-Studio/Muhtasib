// Small shared widgets: buttons, modal panels and the settings overlay.
import Phaser from "phaser";
import { STRINGS } from "../strings/fa";
import { session } from "./session";
import { TEXT_SCALES, bodyText, headerText, setTextScale, textScale } from "./text";

type Style = Phaser.Types.GameObjects.Text.TextStyle;

/** A parchment-coloured text button. Works the same with mouse and touch. */
export function button(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  style: Style = {},
): Phaser.GameObjects.Text {
  const text = scene.add
    .text(x, y, label, bodyText({
      fontSize: "30px",
      color: "#2a1a10",
      backgroundColor: "#f7e3b5",
      padding: { x: 22, y: 10 },
      ...style,
    }))
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  text.on("pointerover", () => text.setBackgroundColor("#ffd98a"));
  text.on("pointerout", () => text.setBackgroundColor((style.backgroundColor as string) ?? "#f7e3b5"));
  text.on("pointerup", (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
    event.stopPropagation();
    onClick();
  });
  return text;
}

/** A dimmed full-screen layer that swallows input, with a container on top. */
export function modal(scene: Phaser.Scene, depth: number, onBackdrop?: () => void): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0).setDepth(depth);
  const backdrop = scene.add.rectangle(960, 540, 1920, 1080, 0x000000, 0.65).setInteractive();
  if (onBackdrop) backdrop.on("pointerup", onBackdrop);
  container.add(backdrop);
  return container;
}

/** The gear button and its overlay: time pressure and text size, available in every phase. */
export function addSettings(scene: Phaser.Scene, x: number, y: number, onTextSize: () => void) {
  const gear = scene.add.image(x, y, "ui-icon-settings").setDisplaySize(64, 64).setDepth(80).setInteractive({ useHandCursor: true });
  gear.on("pointerup", () => openSettings(scene, onTextSize));
  return gear;
}

function openSettings(scene: Phaser.Scene, onTextSize: () => void) {
  const panel = modal(scene, 200, () => panel.destroy());
  panel.add(scene.add.image(960, 540, "menu-panel").setDisplaySize(620, 620).setInteractive());
  panel.add(scene.add.text(960, 330, STRINGS.settings, headerText({ fontSize: "44px", color: "#2a1a10" })).setOrigin(0.5));

  const campaign = session().campaign;
  const pressure = button(scene, 960, 470, STRINGS.timePressure(campaign.state.timePressure), () => {
    campaign.send({ type: "setTimePressure", on: !campaign.state.timePressure });
    pressure.setText(STRINGS.timePressure(campaign.state.timePressure));
  });
  const size = scene.add.text(960, 580, STRINGS.textSize(textScale), bodyText({ fontSize: "30px", color: "#2a1a10" })).setOrigin(0.5);
  const step = (dir: number) => {
    const i = Phaser.Math.Clamp(TEXT_SCALES.indexOf(textScale) + dir, 0, TEXT_SCALES.length - 1);
    setTextScale(TEXT_SCALES[i]!);
    panel.destroy();
    onTextSize();
  };
  panel.add([
    pressure,
    size,
    button(scene, 820, 670, STRINGS.smaller, () => step(-1)),
    button(scene, 1100, 670, STRINGS.larger, () => step(1)),
    button(scene, 960, 745, STRINGS.close, () => panel.destroy()),
  ]);
}

/** A fixed-width block of right-to-left body text whose top-right corner sits at (x, y). */
export function paragraph(scene: Phaser.Scene, x: number, y: number, text: string, width: number, style: Style = {}) {
  return scene.add
    .text(x, y, text, bodyText({ wordWrap: { width, useAdvancedWrap: true }, ...style }))
    .setOrigin(1, 0);
}
