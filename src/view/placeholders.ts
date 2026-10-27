import Phaser from "phaser";
import type { AssetEntry } from "../assets/manifest";

/** Draws a labelled box of the asset's listed size under its texture key, so missing art never crashes the game. */
export function makePlaceholder(scene: Phaser.Scene, key: string, { width, height }: AssetEntry) {
  const box = scene.add.graphics();
  box.fillStyle(0x5a3d6b, 0.85).fillRect(0, 0, width, height);
  box.lineStyle(4, 0xf4d9a8, 1).strokeRect(2, 2, width - 4, height - 4);
  box.lineBetween(0, 0, width, height).lineBetween(width, 0, 0, height);
  const label = scene.add
    .text(width / 2, height / 2, key, {
      fontFamily: "monospace",
      fontSize: `${Math.max(10, Math.min(28, width / 10))}px`,
      color: "#fff4dc",
      backgroundColor: "#00000099",
      align: "center",
      wordWrap: { width: width - 8, useAdvancedWrap: true },
    })
    .setOrigin(0.5);
  const rt = scene.make.renderTexture({ width, height }, false);
  rt.draw(box).draw(label);
  rt.saveTexture(key);
  box.destroy();
  label.destroy();
}
