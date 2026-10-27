import Phaser from "phaser";
import { ASSET_MANIFEST } from "../assets/manifest";

const BLINK_MS = 120;

/** Fixed per-character blink interval, so blinking is regular but not in sync across visitors. */
function blinkInterval(portrait: string): number {
  let hash = 0;
  for (const ch of portrait) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return 3200 + (hash % 1800);
}

/**
 * Swaps in `<portrait>_blink` for ~120 ms on a fixed interval, if that frame is in the manifest.
 * Presentation only. Returns a stop function that also cancels a blink in progress.
 */
export function startBlinking(scene: Phaser.Scene, image: Phaser.GameObjects.Image, portrait: string): () => void {
  const blinkKey = `${portrait}_blink`;
  if (!(blinkKey in ASSET_MANIFEST)) return () => {};
  let reopen: Phaser.Time.TimerEvent | undefined;
  const loop = scene.time.addEvent({
    delay: blinkInterval(portrait),
    loop: true,
    callback: () => {
      image.setTexture(blinkKey);
      reopen = scene.time.delayedCall(BLINK_MS, () => image.setTexture(portrait));
    },
  });
  return () => {
    loop.remove();
    reopen?.remove();
  };
}
