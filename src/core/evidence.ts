// Compare mode: which evidence exists right now, and what two pieces reveal side by side.
import { hasTool } from "./affordances";
import type { CampaignEvent, CampaignState, CaseDef } from "./types";

/**
 * Evidence ids: an item on the desk (`naser-deed`), one of its clauses (`naser-deed#margin`),
 * a rulebook page (`rule:loan-benefit`), a registry seal (`registry:guild-spice`) or a
 * debtors' ledger name (`ledger:kazem`).
 */
export function evidenceAvailable(state: CampaignState, id: string): boolean {
  const colon = id.indexOf(":");
  if (colon >= 0) {
    const [kind, rest] = [id.slice(0, colon), id.slice(colon + 1)];
    if (kind === "rule") return state.unlocked.rules.includes(rest);
    if (kind === "registry") return hasTool(state, "sealRegistry");
    if (kind === "ledger") return hasTool(state, "debtorsLedger") && state.ledgerNames.some((n) => n.id === rest);
    return false;
  }
  const [itemId, clauseId] = id.split("#");
  const item = state.desk.find((i) => i.id === itemId);
  if (!item) return false;
  return clauseId === undefined || (item.clauses ?? []).some((c) => c.id === clauseId);
}

/** What comparing two available pieces of evidence shows. */
export function compareEvidence(state: CampaignState, def: CaseDef, a: string, b: string): CampaignEvent {
  const between: [string, string] = [a, b];
  const authored = (def.discrepancies ?? []).find(
    (d) => (d.between[0] === a && d.between[1] === b) || (d.between[0] === b && d.between[1] === a),
  );
  if (authored) return { type: "discrepancyRevealed", id: authored.id, between, note: authored.note };

  // A seal against its registry entry needs no authoring: forgeries emerge from the seal data.
  const [registry, other] = a.startsWith("registry:") ? [a, b] : [b, a];
  if (registry.startsWith("registry:")) {
    const guild = registry.slice("registry:".length);
    const item = state.desk.find((i) => i.id === other.split("#")[0]);
    if (item?.seal?.guild === guild) {
      if (!item.seal.forged) return { type: "sealMatched", item: item.id, guild };
      return { type: "discrepancyRevealed", id: `forged-seal:${item.id}`, between, note: "" };
    }
  }
  return { type: "noConflict", between };
}

/** Adds the names on a case's contracts to the debtors' ledger. */
export function recordParties(state: CampaignState, def: CaseDef) {
  for (const item of def.presents) {
    for (const party of item.parties ?? []) {
      const entry = state.ledgerNames.find((n) => n.id === party.id);
      if (!entry) state.ledgerNames.push({ id: party.id, name: party.name, cases: [def.id] });
      else if (!entry.cases.includes(def.id)) entry.cases.push(def.id);
    }
  }
}

