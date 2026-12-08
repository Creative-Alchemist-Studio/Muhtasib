// Vite plugin: in a build, re-encode every PNG in the output folder to WebP and drop
// the PNG. The art in assets/ stays the PNGs the generator writes and `npm run dev`
// serves them as they are; only the web build ships WebP (about an eighth of the size).
//
// It also defines __WEBP_ART__ (true in a build, false in dev and tests), which
// src/assets/artUrl.ts reads to ask for the .webp twin of each manifest PNG. A PNG
// that is missing gets no twin, so its .webp 404s and the placeholder still appears.

import { availableParallelism } from "node:os";
import { readdir, stat, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";

// Painted art: quality 85 is indistinguishable at game size. Alpha is kept lossless
// so sprite edges and cut-outs stay clean.
const WEBP = { quality: 85, alphaQuality: 100, effort: 5, smartSubsample: true };

/** @returns {import("vite").Plugin} */
export function webpArt() {
  let outDir = "";
  let isBuild = false;
  return {
    name: "muhtasib:webp-art",
    config(_config, { command }) {
      return { define: { __WEBP_ART__: JSON.stringify(command === "build") } };
    },
    configResolved(config) {
      isBuild = config.command === "build";
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      if (!isBuild) return;
      const pngs = await findPngs(outDir);
      let before = 0;
      let after = 0;
      await forEachLimited(pngs, availableParallelism(), async (png) => {
        const webp = png.replace(/\.png$/i, ".webp");
        const { size: pngSize } = await stat(png);
        const { size: webpSize } = await sharp(png).webp(WEBP).toFile(webp);
        before += pngSize;
        after += webpSize;
        await unlink(png);
      });
      const mb = (bytes) => (bytes / 1e6).toFixed(1);
      console.log(`webp-art: ${pngs.length} PNGs, ${mb(before)} MB → WebP, ${mb(after)} MB`);
    },
  };
}

/** @param {string} dir @returns {Promise<string[]>} */
async function findPngs(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /\.png$/i.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * @template T
 * @param {T[]} items @param {number} limit @param {(item: T) => Promise<void>} work
 */
async function forEachLimited(items, limit, work) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await work(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
