import type { Knock } from "../core/types";

// Placeholder sounds, synthesised so no audio files are needed: only the
// tell-carrying knock and the stamp thump exist in P1.
let ctx: AudioContext | undefined;

function audio(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function thud(frequency: number, decay: number, gain: number) {
  const a = audio();
  const osc = a.createOscillator();
  const env = a.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency, a.currentTime);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.6, a.currentTime + decay);
  env.gain.setValueAtTime(gain, a.currentTime);
  env.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + decay);
  osc.connect(env).connect(a.destination);
  osc.start();
  osc.stop(a.currentTime + decay);
}

export function playKnock(sound: Knock) {
  // Solid: short and bright. Hollow: lower, with a resonant ring.
  if (sound === "solid") thud(900, 0.07, 0.5);
  else {
    thud(320, 0.35, 0.6);
    thud(640, 0.25, 0.2);
  }
}

export function playStamp() {
  thud(110, 0.18, 0.9);
}
