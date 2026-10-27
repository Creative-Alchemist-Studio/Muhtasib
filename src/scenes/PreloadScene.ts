import Phaser from "phaser";
import { ASSET_MANIFEST } from "../assets/manifest";
import { makePlaceholder } from "../view/placeholders";

/** Loads every manifest texture that exists; any that fail get a labelled placeholder. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("preload");
  }

  preload() {
    for (const [key, { path }] of Object.entries(ASSET_MANIFEST)) {
      // Vite serves assets/ as the public root.
      this.load.image(key, path.replace(/^assets\//, ""));
    }
  }

  create() {
    // Checked by result, not by loader event: a missing file can 404 or come back
    // as the dev server's HTML fallback, which only fails when decoded.
    const missing = Object.keys(ASSET_MANIFEST).filter((key) => !this.textures.exists(key));
    for (const key of missing) makePlaceholder(this, key, ASSET_MANIFEST[key]!);
    if (missing.length > 0) console.info(`Placeholders for missing art: ${missing.join(", ")}`);
    this.scene.start("booth");
  }
}
