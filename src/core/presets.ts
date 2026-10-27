// Starting states for the debug day-select, so Day 9 can be tested without replaying Days 1–8.
import { initialState } from "./campaign";
import type { CampaignState, Snapshot } from "./types";

export const PRESETS = {
  /** A new game. */
  fresh: () => {},
  /** A careful, well-paid muhtasib: money in the purse, the family fed. */
  comfortable: (s: CampaignState) => {
    s.purse.clean = 80;
    s.hidden.accuracy = 20;
    s.hidden.bazaarTrust = 3;
  },
  /** Barely getting by: an empty purse and a hungry, cold family. */
  struggling: (s: CampaignState) => {
    s.purse.clean = 4;
    for (const member of Object.values(s.family)) {
      member.hunger = 2;
      member.cold = 1;
    }
    s.hidden.bazaarTrust = -2;
  },
  /** Has been pocketing bribes: tainted coins in the purse and Integrity low. */
  corrupt: (s: CampaignState) => {
    s.purse.clean = 20;
    s.purse.tainted = 30;
    s.hidden.integrity = -6;
    s.hidden.standing = 2;
  },
} satisfies Record<string, (state: CampaignState) => void>;

export type PresetName = keyof typeof PRESETS;

export function presetSnapshot(name: PresetName): Snapshot {
  const state = initialState();
  PRESETS[name](state);
  return { version: 2, state };
}
