import type { Plugin } from "vite";

/** Re-encodes the build's PNGs to WebP and defines __WEBP_ART__; see webp-art.mjs. */
export function webpArt(): Plugin;
