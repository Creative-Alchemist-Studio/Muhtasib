import { canInspectWarehouse, hasTool, notebookHere, openQuestions, returnableBribes, stampableVerdicts, type DeepReadonly } from "./affordances";
import { compareEvidence, evidenceAvailable, recordParties } from "./evidence";
import { eveningExpenses, isIllOn, payFromPurse, settleEvening } from "./home";
import { computeTilt } from "./scale";
import { TUNING } from "./tuning";
import { toolsUnlockedOn, verdictsUnlockedOn } from "./unlocks";
import type {
  Action,
  CampaignEvent,
  CampaignState,
  CaseDef,
  Conditional,
  Content,
  CrierEntry,
  DeskItem,
  HiddenState,
  Snapshot,
  Tool,
  Verdict,
} from "./types";

export interface Campaign {
  /** Read-only: the only way to change the campaign is send(). */
  readonly state: DeepReadonly<CampaignState>;
  /** Events produced by the last beginDay or send. */
  readonly events: CampaignEvent[];
  /** Starts the given day at its morning Crier. */
  beginDay(day: number): CampaignEvent[];
  send(action: Action): CampaignEvent[];
  snapshot(): Snapshot;
}

/** Returned by a step when the action is refused; nothing it did is kept. */
class Refusal {
  constructor(readonly reason: string) {}
}

export function createCampaign(content: Content, from?: Snapshot): Campaign {
  if (from && from.version !== 2) throw new Error(`Unsupported snapshot version ${String(from.version)}`);
  let state: CampaignState = from ? structuredClone(from.state) : initialState();
  let events: CampaignEvent[] = [];

  function caseDef(id: string): CaseDef {
    const def = content.cases[id];
    if (!def) throw new Error(`Unknown case ${id}`);
    return def;
  }

  function currentDef(): CaseDef {
    return caseDef(state.currentCase!.id);
  }

  function has(tool: Tool) {
    return hasTool(state, tool);
  }

  // ---- Days and phases --------------------------------------------------------

  function beginDay(day: number, out: CampaignEvent[]) {
    const dayDef = content.days[day];
    if (!dayDef) throw new Error(`No day file for day ${day}`);
    const decreedSoFar = Object.values(content.days)
      .filter((d) => d.day <= day)
      .sort((a, b) => a.day - b.day)
      .flatMap((d) => d.decrees ?? []);

    for (const effect of state.scheduledEffects.filter((e) => e.day === day)) applyHidden(effect.hidden);
    state.scheduledEffects = state.scheduledEffects.filter((e) => e.day > day);

    const applies = (slot: Conditional) =>
      !(slot.ifFlag && !state.flags[slot.ifFlag]) && !(slot.unlessFlag && state.flags[slot.unlessFlag]);
    const visitors = dayDef.visitors.flatMap((slot) => (typeof slot === "string" ? [slot] : applies(slot) ? [slot.case] : []));
    const news = (dayDef.crier ?? []).flatMap((slot) => (typeof slot === "string" ? [slot] : applies(slot) ? [slot.line] : []));

    const lines: CrierEntry[] = [
      ...state.crierSchedule.filter((c) => c.day === day).map((c) => ({ kind: "consequence" as const, line: c.line })),
      ...news.map((line) => ({ kind: "news" as const, line })),
      ...(dayDef.decrees ?? []).flatMap((rule) => {
        const decree = content.rules[rule]!.decree;
        return decree ? [{ kind: "decree" as const, line: decree }] : [];
      }),
    ];

    state = {
      ...state,
      day,
      phase: "morning",
      time: 0,
      noonTaken: false,
      servedToday: 0,
      visitorsToday: visitors.length,
      morning: { lines },
      queue: visitors,
      currentCase: null,
      desk: [],
      wagesToday: 0,
      citationsToday: [],
      evening: null,
      crierSchedule: state.crierSchedule.filter((c) => c.day > day),
      unlocked: { verdicts: verdictsUnlockedOn(day), tools: toolsUnlockedOn(day), rules: decreedSoFar },
    };
    out.push({ type: "dayBegan", day });
    for (const entry of lines) out.push({ type: "crier", ...entry });
    for (const rule of dayDef.decrees ?? []) out.push({ type: "rulebookPage", rule });
  }

  function advance(out: CampaignEvent[]): Refusal | void {
    switch (state.phase) {
      case "morning":
      case "noon":
        state.phase = "booth";
        callNextVisitor(out);
        return;
      case "evening":
        return closeEvening(out);
      default:
        return new Refusal(`Nothing to advance to during ${state.phase}`);
    }
  }

  function callNextVisitor(out: CampaignEvent[]) {
    const [next, ...rest] = state.queue;
    if (next === undefined) return endDay(out);
    const def = caseDef(next);
    state.queue = rest;
    state.currentCase = { id: def.id, visitor: { ...def.visitor }, claim: def.claim };
    if (def.companion) state.currentCase.companion = { ...def.companion };
    state.desk = [...def.presents, ...content.officialWeights].map((item) => ({ ...structuredClone(item), location: "desk" }));
    state.scale = def.scale ? { ...def.scale } : { leftArm: 1, rightArm: 1 };
    state.tilt = 0;
    recordParties(state, def);
    state.revealed = [];
    state.questioned = [];
    state.actionCounts = {};
    state.atWarehouse = false;
    state.pouch = null;
    out.push({ type: "visitorArrived", caseId: def.id, visitor: def.visitor, ...(def.companion && { companion: def.companion }) });
    out.push({ type: "dialogue", speaker: def.visitor.name, line: def.claim });
    if (def.bribe) {
      state.pouch = { amount: def.bribe.amount, giver: def.bribe.giver };
      out.push({ type: "bribeOffered", amount: def.bribe.amount, giver: def.bribe.giver });
    }
  }

  /** After a case ends: sunset, the noon break, or the next visitor. */
  function afterCase(out: CampaignEvent[]) {
    state.currentCase = null;
    state.desk = [];
    state.tilt = 0;
    state.servedToday += 1;
    if (state.time >= TUNING.daylight) return sunset(out);
    const noonDue = state.time >= TUNING.daylight / 2 || state.servedToday >= Math.ceil(state.visitorsToday / 2);
    if (!state.noonTaken && noonDue && state.queue.length > 0) {
      state.noonTaken = true;
      state.phase = "noon";
      out.push({ type: "noonBreak" });
      return;
    }
    callNextVisitor(out);
  }

  function sunset(out: CampaignEvent[]) {
    const home = [...(state.currentCase ? [state.currentCase.id] : []), ...state.queue];
    if (home.length > 0) out.push({ type: "sentHome", caseIds: home });
    state.queue = [];
    endDay(out);
  }

  function endDay(out: CampaignEvent[]) {
    state.currentCase = null;
    state.desk = [];
    state.tilt = 0;
    let docked = 0;
    if (state.citationsToday.length >= TUNING.citations.perDayToDock) {
      docked = Math.min(state.purse.clean, Math.floor(state.wagesToday * TUNING.citations.dockShare));
      state.purse.clean -= docked;
    }
    const mistakes = state.rulings
      .filter((r) => r.day === state.day && !r.correct)
      .map((r) => ({ caseId: r.caseId, verdict: r.verdict, correct: [...caseDef(r.caseId).correctVerdicts] }));
    out.push({ type: "dayEnded", day: state.day, wages: state.wagesToday, citations: [...state.citationsToday], docked, mistakes });
    if (state.citations >= TUNING.citations.toDismissal) return reachEnding("dismissed", out);
    beginEvening(out);
  }

  function beginEvening(out: CampaignEvent[]) {
    state.phase = "evening";
    const ill = isIllOn(state.day);
    if (ill && !state.bibiIll) {
      state.family.bibi.sickness = Math.max(1, state.family.bibi.sickness);
      out.push({ type: "storyBeat", id: "bibiFallsIll" });
    } else if (!ill && state.bibiIll) {
      state.family.bibi.sickness = 0;
      out.push({ type: "storyBeat", id: "bibiRecovers" });
    }
    state.bibiIll = ill;
    const request = content.days[state.day]?.eveningRequest;
    state.evening = { expenses: eveningExpenses(state), request: request ? structuredClone(request) : null, requestAnswered: false };
    out.push({ type: "eveningBegan", day: state.day });
  }

  function payExpense(id: string, pay: boolean, out: CampaignEvent[]): Refusal | void {
    const expense = state.evening!.expenses.find((e) => e.id === id);
    if (!expense) return new Refusal(`No ${id} bill tonight`);
    if (expense.paid === pay) return;
    if (pay) {
      const split = payFromPurse(state, expense.cost);
      if (!split) return new Refusal(`The purse cannot cover the ${id}`);
      expense.paidWith = split;
    } else {
      state.purse.clean += expense.paidWith!.clean;
      state.purse.tainted += expense.paidWith!.tainted;
      if (expense.paidWith!.tainted > 0) state.hidden.integrity += TUNING.bribes.integrityPerTaintedPayment;
      delete expense.paidWith;
    }
    expense.paid = pay;
    out.push({ type: "expenseChanged", expense: expense.id, paid: pay });
  }

  function closeEvening(out: CampaignEvent[]) {
    if (settleEvening(state, out)) return reachEnding("empty-table", out);
    state.evening = null;
    if (!content.days[state.day + 1]) return reachEnding("act1-end", out);
    beginDay(state.day + 1, out);
  }

  function answerRequest(lend: boolean, out: CampaignEvent[]): Refusal | void {
    const request = state.evening!.request;
    if (!request || state.evening!.requestAnswered) return new Refusal("No one is asking for a loan");
    if (lend) {
      if (!payFromPurse(state, request.amount)) return new Refusal("The purse cannot cover the loan");
      state.loans.push({ to: request.id, amount: request.amount, day: state.day });
      if (!state.allies.includes(request.id)) state.allies.push(request.id);
      state.hidden.communityFund += TUNING.loans.communityFund;
      out.push({ type: "loanGranted", to: request.id, amount: request.amount });
      out.push({ type: "dialogue", speaker: request.from.name, line: request.thanks });
    } else {
      out.push({ type: "loanRefused", to: request.id });
      out.push({ type: "dialogue", speaker: request.from.name, line: request.refused });
    }
    state.evening!.requestAnswered = true;
  }

  function returnPocketed(caseId: string, out: CampaignEvent[]): Refusal | void {
    if (!returnableBribes(state).some((b) => b.caseId === caseId)) return new Refusal(`No returnable bribe from case ${caseId}`);
    const bribe = state.bribes.find((b) => b.caseId === caseId && !b.returned)!;
    state.purse.tainted -= bribe.amount;
    state.hidden.integrity += TUNING.bribes.integrityPerPocket;
    bribe.returned = true;
    out.push({ type: "bribeReturned", amount: bribe.amount, caseId });
  }

  function readNotebook(out: CampaignEvent[]): Refusal | void {
    const pages = content.days[state.day]?.notebook?.pages;
    if (state.notebook === "hidden" || !pages) return new Refusal("No notebook to read");
    state.notebook = "read";
    state.flags.act2Hook = true;
    out.push({ type: "notebookRead", pages: [...pages] });
  }

  function eveningAction(action: Action, out: CampaignEvent[]): Refusal | void {
    switch (action.type) {
      case "payExpense":
        return payExpense(action.expense, action.pay, out);
      case "lend":
        return answerRequest(true, out);
      case "refuseLoan":
        return answerRequest(false, out);
      default:
        return new Refusal(`${action.type} is not available in the evening`);
    }
  }

  function reachEnding(ending: CampaignState["ending"] & string, out: CampaignEvent[]) {
    state.phase = "ended";
    state.ending = ending;
    out.push({ type: "endingReached", ending });
  }

  // ---- Booth actions ------------------------------------------------------------

  function deskItem(id: string) {
    return state.desk.find((item) => item.id === id);
  }

  function moveItem(id: string, location: DeskItem["location"], out: CampaignEvent[]): Refusal | void {
    const item = deskItem(id);
    if (!item) return new Refusal(`No ${id} on the desk`);
    if (item.trueMass === undefined) return new Refusal(`${id} cannot be weighed`);
    item.location = location;
    retilt(out);
  }

  function retilt(out: CampaignEvent[]) {
    state.tilt = computeTilt(state.scale, state.desk);
    out.push({ type: "scaleTilted", angle: state.tilt });
  }

  function tap(id: string, out: CampaignEvent[]): Refusal | void {
    const item = deskItem(id);
    if (!item) return new Refusal(`No ${id} on the desk`);
    if (item.knock) out.push({ type: "knock", item: id, sound: item.knock });
  }

  function swapPans(out: CampaignEvent[]): Refusal | void {
    if (!has("panSwap")) return new Refusal("Pan swap is not available yet");
    for (const item of state.desk) {
      if (item.location !== "desk") item.location = item.location === "left" ? "right" : "left";
    }
    out.push({ type: "pansSwapped" });
    retilt(out);
  }

  function compare(a: string, b: string, out: CampaignEvent[]): Refusal | void {
    if (!has("compare")) return new Refusal("Compare mode arrives with the first documents, on Day 3");
    if (a === b) return new Refusal("Compare needs two different pieces of evidence");
    for (const id of [a, b]) if (!evidenceAvailable(state, id)) return new Refusal(`No evidence ${id} to hand`);
    const result = compareEvidence(state, currentDef(), a, b);
    if (result.type === "discrepancyRevealed") {
      if (state.revealed.includes(result.id)) return void out.push(result);
      state.revealed.push(result.id);
    }
    out.push(result);
  }

  function question(id: string, out: CampaignEvent[]): Refusal | void {
    const discrepancy = openQuestions(content, state).find((d) => d.id === id);
    if (!discrepancy) return new Refusal(`Nothing (more) to ask about ${id}`);
    state.questioned.push(id);
    state.hidden.evidence += 1;
    for (const line of discrepancy.exchange ?? []) out.push({ type: "dialogue", ...line });
  }

  function magnify(id: string, out: CampaignEvent[]): Refusal | void {
    if (!has("magnifier")) return new Refusal("The magnifier is not on the desk yet");
    const item = deskItem(id);
    if (!item) return new Refusal(`No ${id} on the desk`);
    if (item.detail) {
      out.push({ type: "magnified", item: id, ...(item.detail.texture && { texture: item.detail.texture }), note: item.detail.note });
    } else if (item.seal) {
      out.push({ type: "magnified", item: id, texture: `seal-${item.seal.guild}${item.seal.forged ? "_forged" : ""}`, note: null });
    } else out.push({ type: "magnified", item: id, note: null });
  }

  function inspectWarehouse(out: CampaignEvent[]): Refusal | void {
    if (!canInspectWarehouse(content, state)) return new Refusal("No storehouse to inspect");
    const def = currentDef();
    state.atWarehouse = true;
    out.push({ type: "warehouseOpened", caseId: def.id });
  }

  function takeBribe(pocket: boolean, out: CampaignEvent[]): Refusal | void {
    if (!has("drawer") || !state.pouch) return new Refusal("There is no pouch on the desk");
    const { amount, giver } = state.pouch;
    const def = currentDef();
    state.pouch = null;
    if (!pocket) return void out.push({ type: "bribeReturned", amount, caseId: def.id });
    state.purse.tainted += amount;
    state.hidden.integrity -= TUNING.bribes.integrityPerPocket;
    state.bribes.push({ caseId: def.id, giver, amount, returnBy: def.bribe!.returnBy, returned: false });
    out.push({ type: "bribePocketed", amount });
  }

  function openCompartment(out: CampaignEvent[]): Refusal | void {
    if (!notebookHere(content, state) || state.notebook !== "hidden") {
      return new Refusal("The drawer has no hidden compartment to open");
    }
    state.notebook = "found";
    out.push({ type: "notebookFound" });
  }

  function testInBowl(id: string, out: CampaignEvent[]): Refusal | void {
    if (!has("waterBowl")) return new Refusal("The water bowl is not on the desk yet");
    const item = deskItem(id);
    if (!item) return new Refusal(`No ${id} on the desk`);
    out.push({ type: "bleed", item: id, profile: item.bleed ?? "none" });
  }

  function testOnSlate(id: string, out: CampaignEvent[]): Refusal | void {
    if (!has("dropSlate")) return new Refusal("The drop slate is not on the desk yet");
    const item = deskItem(id);
    if (!item) return new Refusal(`No ${id} on the desk`);
    out.push({ type: "drop", item: id, profile: item.drop ?? "none" });
  }

  function stamp(verdict: Verdict, out: CampaignEvent[]): Refusal | void {
    if (!stampableVerdicts(content, state).includes(verdict)) return new Refusal(`The ${verdict} stamp cannot be used here`);
    const def = currentDef();
    if (def.warehouse && !state.atWarehouse) return new Refusal("Inspect the warehouse before ruling on it");
    if (state.pouch) {
      out.push({ type: "bribeReturned", amount: state.pouch.amount, caseId: def.id });
      state.pouch = null;
    }
    const pocketed = state.bribes.find((b) => b.caseId === def.id && !b.returned);
    // Referral is never wrong, so it is not ruling against the giver.
    if (pocketed && def.bribe && verdict !== def.bribe.favours && verdict !== "refer") state.hidden.standing -= TUNING.bribes.standingOnDoubleCross;
    const correct = verdict === "refer" || def.correctVerdicts.includes(verdict);
    out.push({ type: "verdictStamped", caseId: def.id, verdict });
    state.rulings.push({ day: state.day, caseId: def.id, verdict, correct });
    state.hidden.accuracy += correct ? 1 : -1;
    if (correct) {
      state.purse.clean += TUNING.wagePerCorrectVerdict;
      state.wagesToday += TUNING.wagePerCorrectVerdict;
      out.push({ type: "wageEarned", amount: TUNING.wagePerCorrectVerdict });
    }
    if (verdict === "advice" && def.advice) out.push({ type: "advice", line: def.advice });
    if (verdict === "advice" && correct) applyHidden(TUNING.advice);
    const consequence = def.consequences[verdict];
    if (consequence?.reply) out.push({ type: "dialogue", ...consequence.reply });
    applyHidden(consequence?.hidden ?? {});
    state.crierSchedule.push(...(consequence?.crier ?? []).map((line) => ({ ...line })));
    Object.assign(state.flags, consequence?.flags);
    if (consequence?.breadPrice) {
      const { delta, days } = consequence.breadPrice;
      state.scheduledEffects.push(
        { day: state.day + 1, hidden: { breadPriceIndex: delta } },
        { day: state.day + 1 + days, hidden: { breadPriceIndex: -delta } },
      );
    }
    if (consequence?.citation) {
      state.citationsToday.push(def.id);
      state.citations += 1;
    }
    out.push({ type: "caseEnded", caseId: def.id });
  }

  function applyHidden(delta: Partial<HiddenState>) {
    for (const [key, value] of Object.entries(delta)) state.hidden[key as keyof HiddenState] += value;
  }

  /** Lines a visitor says the nth time the player does something. */
  function react(type: Action["type"], out: CampaignEvent[]) {
    const def = currentDef();
    const count = (state.actionCounts[type] ?? 0) + 1;
    state.actionCounts[type] = count;
    for (const reaction of def.reactions ?? []) {
      if (reaction.on === type && (reaction.nth ?? 1) === count) {
        out.push({ type: "dialogue", speaker: def.visitor.name, line: reaction.line });
      }
    }
  }

  function boothAction(action: Action, out: CampaignEvent[]): Refusal | void {
    switch (action.type) {
      case "placeOnPan":
        return moveItem(action.item, action.pan, out);
      case "removeFromPan":
        return moveItem(action.item, "desk", out);
      case "tap":
        return tap(action.item, out);
      case "swapPans":
        return swapPans(out);
      case "compare":
        return compare(action.a, action.b, out);
      case "question":
        return question(action.discrepancy, out);
      case "magnify":
        return magnify(action.item, out);
      case "inspectWarehouse":
        return inspectWarehouse(out);
      case "pocketBribe":
        return takeBribe(true, out);
      case "returnBribe":
        return takeBribe(false, out);
      case "openCompartment":
        return openCompartment(out);
      case "testInBowl":
        return testInBowl(action.item, out);
      case "testOnSlate":
        return testOnSlate(action.item, out);
      case "stamp":
        return stamp(action.verdict, out);
      default:
        return new Refusal(`${action.type} is not available`);
    }
  }

  /** Applies one action; returns a refusal when the action is not allowed. */
  function apply(action: Action, out: CampaignEvent[]): Refusal | void {
    if (action.type === "advance") return advance(out);
    if (state.phase === "ended") return new Refusal("The story has ended");
    if (action.type === "setTimePressure") {
      state.timePressure = action.on;
      return void out.push({ type: "timePressureChanged", on: action.on });
    }
    if (action.type === "returnPocketed") return returnPocketed(action.caseId, out);
    if (action.type === "readNotebook") return readNotebook(out);
    if (action.type === "openCompartment" && state.phase === "noon") return openCompartment(out);
    if (state.phase === "evening") return eveningAction(action, out);
    if (state.phase !== "booth" || !state.currentCase) return new Refusal("No visitor at the booth");

    const result = boothAction(action, out);
    if (result instanceof Refusal) return result;

    const verdictCost = action.type === "stamp" ? ((TUNING.verdictCost as Partial<Record<Verdict, number>>)[action.verdict] ?? 0) : 0;
    const cost = ((TUNING.actionCost as Partial<Record<Action["type"], number>>)[action.type] ?? 0) + verdictCost;
    if (cost > 0 && state.timePressure) {
      state.time += cost;
      out.push({ type: "timeAdvanced", time: state.time });
    }
    if (out.some((e) => e.type === "caseEnded")) return afterCase(out);
    react(action.type, out);
    if (state.time >= TUNING.daylight) sunset(out);
  }

  return {
    get state() {
      return state;
    },
    get events() {
      return events;
    },
    beginDay(day) {
      events = [];
      beginDay(day, events);
      return events;
    },
    send(action) {
      const before = structuredClone(state);
      events = [];
      const result = apply(action, events);
      if (result instanceof Refusal) {
        state = before;
        events = [{ type: "actionRefused", action, reason: result.reason }];
      }
      return events;
    },
    snapshot() {
      return { version: 2, state: structuredClone(state) };
    },
  };
}

export function initialState(): CampaignState {
  return {
    day: 0,
    phase: "morning",
    ending: null,
    timePressure: true,
    time: 0,
    noonTaken: false,
    servedToday: 0,
    visitorsToday: 0,
    morning: null,
    queue: [],
    currentCase: null,
    desk: [],
    scale: { leftArm: 1, rightArm: 1 },
    tilt: 0,
    revealed: [],
    questioned: [],
    actionCounts: {},
    atWarehouse: false,
    pouch: null,
    unlocked: { verdicts: [], tools: [], rules: [] },
    purse: { clean: TUNING.startingPurse, tainted: 0 },
    hidden: { ...TUNING.startingHidden },
    family: {
      soraya: { hunger: 0, cold: 0, sickness: 0 },
      golnar: { hunger: 0, cold: 0, sickness: 0 },
      bibi: { hunger: 0, cold: 0, sickness: 0 },
    },
    bibiIll: false,
    flags: {},
    crierSchedule: [],
    scheduledEffects: [],
    rulings: [],
    wagesToday: 0,
    citationsToday: [],
    citations: 0,
    bribes: [],
    loans: [],
    allies: [],
    ledgerNames: [],
    evening: null,
    notebook: "hidden",
  };
}
