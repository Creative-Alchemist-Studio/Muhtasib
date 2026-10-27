import { defineConfig } from "vite";

// Art lives at assets/<category>/<id>.png (AssetsTODO convention) and is
// served as-is, so a PNG dropped in by the generator appears with no build step.
export default defineConfig({
  publicDir: "assets",
  build: { assetsDir: "bundle" },
});
