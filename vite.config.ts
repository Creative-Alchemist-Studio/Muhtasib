import { defineConfig } from "vitest/config";

// Art lives at assets/<category>/<id>.png (AssetsTODO convention) and is
// served as-is, so a PNG dropped in by the generator appears with no build step.
export default defineConfig({
  publicDir: "assets",
  build: { assetsDir: "bundle" },
  // The on-disk module cache keys a file by its own text, so it would keep a stale
  // import.meta.glob result and hide newly authored case and day files from tests.
  test: { fsModuleCache: false },
});
