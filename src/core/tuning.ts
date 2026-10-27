import type { HiddenState } from "./types";

// Every economy number lives here (GDD §5.7 placeholders) so balancing never touches logic.
export const TUNING = {
  wagePerCorrectVerdict: 4,
  startingPurse: 0,
  startingHidden: {
    accuracy: 0,
    mercy: 0,
    integrity: 0,
    standing: 0,
    bazaarTrust: 0,
    breadPriceIndex: 100,
    communityFund: 0,
    evidence: 0,
  } satisfies HiddenState,
};
