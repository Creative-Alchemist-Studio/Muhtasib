// The one running campaign, its save slot, and which scene shows which phase.
import type Phaser from "phaser";
import { createCampaign, type Campaign } from "../core/campaign";
import { presetSnapshot, type PresetName } from "../core/presets";
import type { Content, Snapshot } from "../core/types";

const SAVE_KEY = "muhtasib.save";

export class Session {
  campaign: Campaign;

  constructor(readonly content: Content) {
    this.campaign = createCampaign(content);
  }

  newGame() {
    this.campaign = createCampaign(this.content);
    this.campaign.beginDay(1);
  }

  /** Debug day-select: any day 1–10 from a preset state. */
  debugStart(day: number, preset: PresetName) {
    this.campaign = createCampaign(this.content, presetSnapshot(preset));
    this.campaign.beginDay(day);
  }

  savedDay(): number | null {
    const save = readSave();
    return save ? save.state.day : null;
  }

  resume(): boolean {
    const save = readSave();
    if (!save) return false;
    try {
      this.campaign = createCampaign(this.content, save);
      return true;
    } catch {
      return false;
    }
  }

  /** Called at the start of each day (the Crier), so closing the browser resumes there. */
  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.campaign.snapshot()));
    } catch {
      // Storage blocked: play continues unsaved.
    }
  }

  clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // Nothing to clear.
    }
  }

  /** Starts the scene for the campaign's current phase. */
  route(from: Phaser.Scene) {
    const phase = this.campaign.state.phase;
    const key = phase === "morning" ? "crier" : phase === "evening" ? "home" : phase === "ended" ? "ending" : "booth";
    from.scene.start(key);
  }
}

function readSave(): Snapshot | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const save = raw ? (JSON.parse(raw) as Snapshot) : null;
    return save?.version === 2 ? save : null;
  } catch {
    return null;
  }
}

let current: Session | undefined;

export function initSession(content: Content) {
  current = new Session(content);
}

export function session(): Session {
  if (!current) throw new Error("Session not started");
  return current;
}
