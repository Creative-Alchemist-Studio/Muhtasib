// Test-side helpers that drive a Campaign only through its public interface.
import { createCampaign, type Campaign } from "../core/campaign";
import { loadContent } from "../content/load";
import type { CampaignEvent, Snapshot, Verdict } from "../core/types";

export const content = loadContent();

export function newCampaign(from?: Snapshot) {
  return createCampaign(content, from);
}

/** Begins a day and walks from the Crier to the booth. */
export function openBooth(campaign: Campaign, day: number): CampaignEvent[] {
  const morning = campaign.beginDay(day);
  return [...morning, ...campaign.send({ type: "advance" })];
}

/** Fresh campaign at the booth on the given day. */
export function atBooth(day: number) {
  const campaign = newCampaign();
  openBooth(campaign, day);
  return campaign;
}

/** Stamps the given verdict on the current case, after visiting the warehouse if it has one. */
export function rule(campaign: Campaign, verdict: Verdict): CampaignEvent[] {
  const id = campaign.state.currentCase?.id;
  if (id && content.cases[id]?.warehouse && !campaign.state.atWarehouse) campaign.send({ type: "inspectWarehouse" });
  return campaign.send({ type: "stamp", verdict });
}

/** Moves on through the noon break until the next visitor (or the day's end). */
export function skipNoon(campaign: Campaign) {
  if (campaign.state.phase === "noon") campaign.send({ type: "advance" });
}

/**
 * Plays the rest of the booth day: each case gets `pick(caseId)` (default: its first correct verdict).
 * Returns every event produced.
 */
export function playBooth(campaign: Campaign, pick?: (caseId: string) => Verdict | undefined): CampaignEvent[] {
  const events: CampaignEvent[] = [];
  for (let guard = 0; guard < 50; guard++) {
    skipNoon(campaign);
    const id = campaign.state.currentCase?.id;
    if (campaign.state.phase !== "booth" || !id) return events;
    events.push(...rule(campaign, pick?.(id) ?? content.cases[id]!.correctVerdicts[0]!));
  }
  throw new Error("Booth day did not end");
}

/** Advances to the named case on today's booth, ruling every earlier case correctly. */
export function reachCase(campaign: Campaign, caseId: string) {
  for (let guard = 0; guard < 50; guard++) {
    skipNoon(campaign);
    const id = campaign.state.currentCase?.id;
    if (id === caseId) return;
    if (!id) throw new Error(`Case ${caseId} never arrived on day ${campaign.state.day}`);
    rule(campaign, content.cases[id]!.correctVerdicts[0]!);
  }
  throw new Error(`Case ${caseId} never arrived`);
}

/** Fresh campaign on the given day, at the given case. */
export function atCase(day: number, caseId: string) {
  const campaign = atBooth(day);
  reachCase(campaign, caseId);
  return campaign;
}

/** Pays every expense the purse can cover, in ledger order. */
export function payWhatYouCan(campaign: Campaign) {
  for (const expense of campaign.state.evening?.expenses ?? []) {
    campaign.send({ type: "payExpense", expense: expense.id, pay: true });
  }
}
