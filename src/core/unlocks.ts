import type { Tool, Verdict } from "./types";

/** The day each verdict stamp arrives on the desk (GDD §5.3, §6). */
export const VERDICT_UNLOCK_DAY: Record<Verdict, number> = {
  approve: 1,
  reject: 1,
  fine: 1,
  refer: 3,
  advice: 5,
  "order-to-sell": 9,
};

/** The day each desk tool arrives (GDD §5.1, §6). */
export const TOOL_UNLOCK_DAY: Record<Tool, number> = {
  scale: 1,
  rulebook: 1,
  waterBowl: 2,
  dropSlate: 2,
  panSwap: 3,
  compare: 3,
  magnifier: 4,
  sealRegistry: 4,
  debtorsLedger: 7,
  drawer: 8,
  warrant: 9,
  notebook: 10,
};

export function verdictsUnlockedOn(day: number): Verdict[] {
  return (Object.keys(VERDICT_UNLOCK_DAY) as Verdict[]).filter((v) => VERDICT_UNLOCK_DAY[v] <= day);
}

export function toolsUnlockedOn(day: number): Tool[] {
  return (Object.keys(TOOL_UNLOCK_DAY) as Tool[]).filter((t) => TOOL_UNLOCK_DAY[t] <= day);
}
