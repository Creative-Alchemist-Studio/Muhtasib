// Defined by scripts/webp-art.mjs: true in a build, whose PNGs it re-encodes to WebP.
declare const __WEBP_ART__: boolean;

/**
 * The URL, relative to the site's base, that serves a manifest path such as
 * "assets/booth/desk-surface.png". Vite serves assets/ as the public root; a build
 * ships the art as WebP, so there the .png becomes .webp.
 */
export function artUrl(path: string, webp: boolean = __WEBP_ART__): string {
  const served = path.replace(/^assets\//, "");
  return webp ? served.replace(/\.png$/i, ".webp") : served;
}
