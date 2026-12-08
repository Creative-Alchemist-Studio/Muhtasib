import { configDefaults, defineConfig } from "vitest/config";
import { webpArt } from "./scripts/webp-art.mjs";

// Art lives at assets/<category>/<id>.png (AssetsTODO convention) and is
// served as-is, so a PNG dropped in by the generator appears with no build step.
// A build re-encodes the copied PNGs to WebP (scripts/webp-art.mjs); assets/ is untouched.
//
// Two pages: the presentation page at the root (index.html) and the game at play/.
// The site is served from "/" locally; the GitHub Pages build passes --base /Muhtasib/.
export default defineConfig({
  publicDir: "assets",
  plugins: [webpArt()],
  build: {
    assetsDir: "bundle",
    rolldownOptions: {
      // Relative to the project root, which is where Vite runs.
      input: { site: "index.html", play: "play/index.html" },
    },
  },
  test: {
    // The on-disk module cache keys a file by its own text, so it would keep a stale
    // import.meta.glob result and hide newly authored case and day files from tests.
    fsModuleCache: false,
    // Agent worktrees live under .claude/; their copies of the tests are not this checkout's.
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
