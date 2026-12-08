import Phaser from "phaser";
import { artUrl } from "../assets/artUrl";
import { ASSET_MANIFEST } from "../assets/manifest";
import { STRINGS } from "../strings/fa";
import { makePlaceholder } from "../view/placeholders";

/** Loads every manifest texture that exists; any that fail get a labelled placeholder. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("preload");
  }

  preload() {
    this.drawProgress();
    // Art URLs are relative to the site's base folder ("/" locally, "/Muhtasib/" on
    // GitHub Pages), whichever page the game itself is on.
    this.load.setPath(import.meta.env.BASE_URL);
    for (const [key, { path }] of Object.entries(ASSET_MANIFEST)) {
      this.load.image(key, artUrl(path));
    }
  }

  create() {
    // Checked by result, not by loader event: a missing file can 404 or come back
    // as the dev server's HTML fallback, which only fails when decoded.
    const missing = Object.keys(ASSET_MANIFEST).filter((key) => !this.textures.exists(key));
    for (const key of missing) makePlaceholder(this, key, ASSET_MANIFEST[key]!);
    if (missing.length > 0) console.info(`Placeholders for missing art: ${missing.join(", ")}`);
    this.scene.start("menu");
  }

  /** The art is large; on the web it can take a while, so show how far along it is. */
  private drawProgress() {
    const width = 720;
    const left = 960 - width / 2;
    this.add.rectangle(960, 560, width + 8, 22, 0x000000).setStrokeStyle(2, 0xc9a24a);
    const fill = this.add.rectangle(left, 560, 0, 14, 0xc9a24a).setOrigin(0, 0.5);
    const label = this.add
      .text(960, 500, STRINGS.loading(0), { fontFamily: "Vazirmatn", fontSize: "30px", color: "#f4d9a8", rtl: true })
      .setOrigin(0.5);
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
      fill.width = width * value;
      label.setText(STRINGS.loading(Math.round(value * 100)));
    });
  }
}
