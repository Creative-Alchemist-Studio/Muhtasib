import type { Verdict } from "./types";

/** The day each verdict stamp arrives on the desk (GDD §5.3, §6). */
export const VERDICT_UNLOCK_DAY: Record<Verdict, number> = {
  approve: 1,
  reject: 1,
  fine: 1,
  refer: 3,
  advice: 5,
  "order-to-sell": 9,
};

export function verdictsUnlockedOn(day: number): Verdict[] {
  return (Object.keys(VERDICT_UNLOCK_DAY) as Verdict[]).filter((v) => VERDICT_UNLOCK_DAY[v] <= day);
}
