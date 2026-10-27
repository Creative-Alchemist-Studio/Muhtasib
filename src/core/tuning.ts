import type { Action, HiddenState } from "./types";

// Every economy and pacing number lives here (GDD §5.7 placeholders) so balancing never touches logic.
export const TUNING = {
  wagePerCorrectVerdict: 4,
  startingPurse: 10,
  startingHidden: {
    accuracy: 0,
    mercy: 0,
    integrity: 0,
    standing: 0,
    bazaarTrust: 0,
    // Points above the normal bread price; each point adds TUNING.expenses.breadPerIndexPoint.
    breadPriceIndex: 0,
    communityFund: 0,
    evidence: 0,
  } satisfies HiddenState,

  /** Daylight in a booth day; the light beam crosses the floor as it is spent. */
  daylight: 120,
  /** Daylight each action spends. Anything unlisted is free. */
  actionCost: {
    placeOnPan: 2,
    removeFromPan: 1,
    swapPans: 2,
    tap: 1,
    testInBowl: 4,
    testOnSlate: 4,
    magnify: 2,
    compare: 3,
    question: 4,
    inspectWarehouse: 10,
    pocketBribe: 1,
    returnBribe: 1,
    stamp: 3,
    openCompartment: 2,
  } satisfies Partial<Record<Action["type"], number>>,
  /** Extra daylight on top of the stamp. */
  verdictCost: { refer: 35, advice: 6 },

  citations: {
    /** This many in one day docks the day's wage. */
    perDayToDock: 3,
    /** Share of the day's wages docked. */
    dockShare: 1,
    /** This many in total and Yusuf is dismissed. */
    toDismissal: 7,
  },

  /** Reject with advice, when it is a correct verdict. */
  advice: { mercy: 1, bazaarTrust: 1 },
  bribes: { integrityPerPocket: 2, integrityPerTaintedPayment: 1, standingOnDoubleCross: 5 },
  loans: { communityFund: 1 },

  expenses: {
    rent: 8,
    breadBase: 4,
    breadPerIndexPoint: 1,
    oil: 2,
    medicine: 6,
    school: 2,
  },
  family: {
    /** Bibi Khanom is ill on these days (inclusive) and needs medicine. */
    bibiIllFrom: 5,
    bibiIllUntil: 9,
    /** A hunger, cold or sickness level this high and the family member is lost. */
    lostAt: 4,
    /** Skipping the school fee this many times and Golnar leaves the maktab. */
    schoolMissesToLeave: 2,
  },
};
