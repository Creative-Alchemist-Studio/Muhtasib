// Code-drawn effects (AssetsTODO §1): the light beam, the colour grade, saffron bleed and milk drop.
// Tests differ in speed and shape as well as colour, so they read without colour vision.
import Phaser from "phaser";
import type { Bleed, Drop } from "../core/types";

/** The skylight's beam crossing the desk: left at dawn, right at sunset. Returns a redraw function. */
export function lightBeam(scene: Phaser.Scene, depth: number): (dayFraction: number) => void {
  const beam = scene.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
  const grade = scene.add.rectangle(960, 540, 1920, 1080, 0x5a2a10, 0).setDepth(60);
  return (t) => {
    const f = Phaser.Math.Clamp(t, 0, 1);
    const x = Phaser.Math.Linear(260, 1660, f);
    beam.clear();
    for (const [width, alpha] of [[280, 0.1], [180, 0.1], [90, 0.12]] as const) {
      beam.fillStyle(0xffe2a0, alpha);
      beam.fillPoints([
        new Phaser.Math.Vector2(x - width / 2 + 120, 470),
        new Phaser.Math.Vector2(x + width / 2 + 120, 470),
        new Phaser.Math.Vector2(x + width / 2 - 120, 1080),
        new Phaser.Math.Vector2(x - width / 2 - 120, 1080),
      ], true);
    }
    // Late afternoon warms and darkens toward sunset.
    scene.tweens.add({ targets: grade, fillAlpha: Math.max(0, f - 0.65) * 0.7, duration: 600 });
  };
}

/** Saffron in the water bowl: slow golden wisps for genuine threads, an instant red cloud for dyed ones. */
export function playBleed(scene: Phaser.Scene, x: number, y: number, profile: Bleed | "none", depth: number) {
  const g = scene.add.graphics().setDepth(depth);
  const cleanup: Phaser.GameObjects.GameObject[] = [g];
  if (profile === "slow") {
    const wisps = Array.from({ length: 9 }, (_, i) => ({ angle: (i / 9) * Math.PI * 2 + 0.3, curl: i % 2 ? 1 : -1 }));
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 2600,
      ease: "Sine.Out",
      onUpdate: (tween) => {
        const p = tween.getValue() ?? 0;
        g.clear().lineStyle(3, 0xf2b630, 0.85);
        for (const w of wisps) {
          const path = new Phaser.Curves.Spline([
            x, y,
            x + Math.cos(w.angle) * 20 * p + w.curl * 8 * p, y + Math.sin(w.angle) * 14 * p,
            x + Math.cos(w.angle + w.curl * 0.5) * 48 * p, y + Math.sin(w.angle + w.curl * 0.5) * 32 * p,
          ]);
          path.draw(g, 16);
        }
      },
    });
    cleanup.push(endFrame(scene, x, y, "fx-saffron-bleed_slow", 110, 2200, depth));
  } else if (profile === "fast") {
    const cloud = { r: 4 };
    scene.tweens.add({
      targets: cloud,
      r: 62,
      duration: 260,
      ease: "Quad.Out",
      onUpdate: () => g.clear().fillStyle(0xc0202a, 0.75).fillCircle(x, y, cloud.r).fillCircle(x + cloud.r * 0.4, y - cloud.r * 0.2, cloud.r * 0.7),
    });
    cleanup.push(endFrame(scene, x, y, "fx-saffron-bleed_fast", 130, 300, depth));
  } else {
    scene.tweens.add({ targets: g, alpha: { from: 1, to: 0 }, duration: 900, onUpdate: () => g.clear().lineStyle(2, 0xffffff, 0.6).strokeCircle(x, y, 30) });
  }
  scene.time.delayedCall(5000, () => cleanup.forEach((o) => o.destroy()));
}

/** Milk on the slate: pure milk holds a round bead, watered milk spreads and runs. */
export function playDrop(scene: Phaser.Scene, x: number, y: number, profile: Drop | "none", depth: number) {
  const g = scene.add.graphics().setDepth(depth);
  const cleanup: Phaser.GameObjects.GameObject[] = [g];
  if (profile === "holding") {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 500,
      ease: "Back.Out",
      onUpdate: (t) => {
        const r = 20 * (t.getValue() ?? 0);
        g.clear().fillStyle(0xfdfaf0, 1).fillCircle(x, y, r).fillStyle(0xffffff, 1).fillCircle(x - r * 0.35, y - r * 0.35, r * 0.25);
      },
    });
    cleanup.push(endFrame(scene, x, y, "fx-milk-drop_holding", 60, 600, depth));
  } else if (profile === "running") {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1400,
      ease: "Sine.Out",
      onUpdate: (t) => {
        const p = t.getValue() ?? 0;
        g.clear().fillStyle(0xf4f2ee, 0.6).fillEllipse(x + 6 * p, y + 22 * p, 30 + 80 * p, 22 + 24 * p);
        g.fillEllipse(x + 30 * p, y + 48 * p, 12 + 20 * p, 26 * p);
      },
    });
    cleanup.push(endFrame(scene, x + 10, y + 20, "fx-milk-drop_running", 110, 1300, depth));
  }
  scene.time.delayedCall(5000, () => cleanup.forEach((o) => o.destroy()));
}

/** Fades the generated end frame in once the drawn animation has run its course. */
function endFrame(scene: Phaser.Scene, x: number, y: number, key: string, size: number, delay: number, depth: number) {
  const image = scene.add.image(x, y, key).setDisplaySize(size, size).setAlpha(0).setDepth(depth + 0.1);
  scene.tweens.add({ targets: image, alpha: 0.95, delay, duration: 500 });
  return image;
}
