// The evening home ledger: expenses, the family's needs and The Empty Table.
import type { DeepReadonly } from "./affordances";
import { TUNING } from "./tuning";
import type { CampaignEvent, CampaignState, Expense, ExpenseId, FamilyMember } from "./types";

/**
 * Tonight's bills, known from the morning on, so the booth can show what home needs. Bread
 * follows the Bread Price Index; unpaid rent is carried over; medicine while Bibi Khanom is ill.
 */
export function tonightsBills(state: DeepReadonly<CampaignState>): Expense[] {
  const { expenses } = TUNING;
  const bills: [ExpenseId, number][] = [
    ["rent", expenses.rent + Number(state.flags.rentOwed ?? 0)],
    ["bread", Math.max(1, expenses.breadBase + state.hidden.breadPriceIndex * expenses.breadPerIndexPoint)],
    ["oil", expenses.oil],
  ];
  if (isIllOn(state.day)) bills.push(["medicine", expenses.medicine]);
  if (!state.flags.golnarOutOfSchool) bills.push(["school", expenses.school]);
  return bills.map(([id, cost]) => ({ id, cost, paid: false }));
}

export function isIllOn(day: number) {
  return day >= TUNING.family.bibiIllFrom && day <= TUNING.family.bibiIllUntil;
}

/** Pays from clean coins first, then tainted; returns false when the purse is short. */
export function payFromPurse(state: CampaignState, amount: number): { clean: number; tainted: number } | null {
  const { clean, tainted } = state.purse;
  if (clean + tainted < amount) return null;
  const fromClean = Math.min(clean, amount);
  const split = { clean: fromClean, tainted: amount - fromClean };
  state.purse.clean -= split.clean;
  state.purse.tainted -= split.tainted;
  if (split.tainted > 0) state.hidden.integrity -= TUNING.bribes.integrityPerTaintedPayment;
  return split;
}

/** Applies the paid and skipped expenses to the family; returns true if someone is lost. */
export function settleEvening(state: CampaignState, out: CampaignEvent[]): boolean {
  const paid = new Set(state.evening!.expenses.filter((e) => e.paid).map((e) => e.id));
  const billed = new Set(state.evening!.expenses.map((e) => e.id));
  const step = (value: number, ok: boolean) => (ok ? Math.max(0, value - 1) : value + 1);
  const members = Object.values(state.family) as FamilyMember[];

  for (const member of members) {
    member.hunger = step(member.hunger, paid.has("bread"));
    member.cold = step(member.cold, paid.has("oil"));
  }

  const rent = state.evening!.expenses.find((e) => e.id === "rent")!;
  state.flags.rentOwed = rent.paid ? 0 : rent.cost;

  if (billed.has("medicine")) {
    state.family.bibi.sickness = paid.has("medicine") ? Math.max(1, state.family.bibi.sickness - 1) : state.family.bibi.sickness + 1;
  }

  if (billed.has("school") && !paid.has("school")) {
    const missed = Number(state.flags.schoolMissed ?? 0) + 1;
    state.flags.schoolMissed = missed;
    if (missed >= TUNING.family.schoolMissesToLeave) {
      state.flags.golnarOutOfSchool = true;
      out.push({ type: "storyBeat", id: "golnarLeavesSchool" });
    } else out.push({ type: "storyBeat", id: "golnarMissesSchool" });
  }

  const lostAt = TUNING.family.lostAt;
  return members.some((m) => m.hunger >= lostAt || m.cold >= lostAt || m.sickness >= lostAt);
}
