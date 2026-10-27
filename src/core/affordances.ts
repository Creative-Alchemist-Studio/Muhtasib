// What the player can do right now. The core's guards and the scenes both read these, so a
// rule such as "ask only about revealed discrepancies" lives in one place.
import { verdictsUnlockedOn } from "./unlocks";
import type { CampaignState, CaseDef, Content, Discrepancy, PocketedBribe, Tool, Verdict } from "./types";

export type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };
type State = DeepReadonly<CampaignState>;

export function hasTool(state: State, tool: Tool): boolean {
  return state.unlocked.tools.includes(tool);
}

/** Revealed discrepancies with an exchange the player has not yet asked about. */
export function openQuestions(content: Content, state: State): Discrepancy[] {
  const def = state.currentCase && content.cases[state.currentCase.id];
  return (def?.discrepancies ?? []).filter(
    (d) => (d.exchange?.length ?? 0) > 0 && state.revealed.includes(d.id) && !state.questioned.includes(d.id),
  );
}

/** Pocketed bribes that can still go back to their givers. */
export function returnableBribes(state: State): DeepReadonly<PocketedBribe>[] {
  return state.bribes.filter((b) => !b.returned && state.day <= b.returnBy && state.purse.tainted >= b.amount);
}

/** True while the visitor's warrant names a storehouse not yet inspected. */
export function canInspectWarehouse(content: Content, state: State): boolean {
  const def = state.currentCase && content.cases[state.currentCase.id];
  return hasTool(state, "warrant") && !!def?.warehouse && !state.atWarehouse;
}

/** Mirza Hasan's notebook lies in the drawer's hidden compartment today. */
export function notebookHere(content: Content, state: State): boolean {
  return hasTool(state, "notebook") && !!content.days[state.day]?.notebook;
}

/** Verdicts that can be stamped on a case on a given day: every unlocked stamp, but no advice at a storehouse. */
export function verdictsForCase(def: Pick<CaseDef, "warehouse">, day: number): Verdict[] {
  return verdictsUnlockedOn(day).filter((v) => !(v === "advice" && def.warehouse));
}

/** Verdicts the player may stamp on the current case. */
export function stampableVerdicts(content: Content, state: State): Verdict[] {
  const def = state.currentCase && content.cases[state.currentCase.id];
  return def ? verdictsForCase(def, state.day) : [];
}
