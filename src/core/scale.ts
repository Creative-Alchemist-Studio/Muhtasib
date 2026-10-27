import type { DeskItem, ScaleDef } from "./types";

/** Beam stop: the furthest the beam can rotate either way, in degrees. */
export const MAX_TILT = 20;
/** How strongly a relative torque imbalance turns into tilt. */
const SENSITIVITY = 8;

/**
 * Beam angle from the true masses on each pan and the scale's arm lengths.
 * Positive means the right pan hangs lower. Hollow stones, filed weights and
 * unequal arms all fall out of this; nothing is scripted per case.
 */
export function computeTilt(scale: ScaleDef, desk: DeskItem[]): number {
  const torque = (pan: "left" | "right", arm: number) =>
    desk.filter((item) => item.location === pan).reduce((sum, item) => sum + (item.trueMass ?? 0), 0) * arm;
  const left = torque("left", scale.leftArm);
  const right = torque("right", scale.rightArm);
  const total = left + right;
  if (total === 0) return 0;
  const imbalance = Math.max(-1, Math.min(1, ((right - left) / total) * SENSITIVITY));
  return imbalance * MAX_TILT;
}
