import { computeTilt } from "./scale";
import { TUNING } from "./tuning";
import { verdictsUnlockedOn } from "./unlocks";
import type {
  Action,
  CampaignEvent,
  CampaignState,
  CaseDef,
  Content,
  DeskItem,
  HiddenState,
  Snapshot,
  Verdict,
} from "./types";

type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };

export interface Campaign {
  /** Read-only: the only way to change the campaign is send(). */
  readonly state: DeepReadonly<CampaignState>;
  /** Events produced by the last beginDay or send. */
  readonly events: CampaignEvent[];
  beginDay(day: number): CampaignEvent[];
  send(action: Action): CampaignEvent[];
  snapshot(): Snapshot;
}

export function createCampaign(content: Content, from?: Snapshot): Campaign {
  if (from && from.version !== 1) throw new Error(`Unsupported snapshot version ${from.version}`);
  let state: CampaignState = from ? structuredClone(from.state) : initialState();
  let events: CampaignEvent[] = [];

  function caseDef(id: string): CaseDef {
    const def = content.cases[id];
    if (!def) throw new Error(`Unknown case ${id}`);
    return def;
  }

  function callNextVisitor(out: CampaignEvent[]) {
    const [next, ...rest] = state.queue;
    if (next === undefined) {
      state.currentCase = null;
      state.desk = [];
      state.phase = "dayEnded";
      out.push({ type: "dayEnded", day: state.day });
      return;
    }
    const def = caseDef(next);
    state.queue = rest;
    state.currentCase = { id: def.id, visitor: { ...def.visitor }, claim: def.claim };
    state.desk = [...def.presents, ...content.officialWeights].map((item) => ({ ...item, location: "desk" }));
    out.push({ type: "visitorArrived", caseId: def.id, visitor: def.visitor });
    out.push({ type: "dialogue", speaker: def.visitor.name, line: def.claim });
  }

  function deskItem(id: string) {
    return state.desk.find((item) => item.id === id);
  }

  function moveItem(id: string, location: DeskItem["location"], out: CampaignEvent[]): string | void {
    const item = deskItem(id);
    if (!item) return `No ${id} on the desk`;
    item.location = location;
    state.tilt = computeTilt(state.scale, state.desk);
    out.push({ type: "scaleTilted", angle: state.tilt });
  }

  function tap(id: string, out: CampaignEvent[]): string | void {
    const item = deskItem(id);
    if (!item) return `No ${id} on the desk`;
    if (item.knock) out.push({ type: "knock", item: id, sound: item.knock });
  }

  function stamp(verdict: Verdict, out: CampaignEvent[]): string | void {
    if (!state.unlockedVerdicts.includes(verdict)) return `The ${verdict} stamp is not on the desk yet`;
    const def = caseDef(state.currentCase!.id);
    const correct = def.correctVerdicts.includes(verdict);
    out.push({ type: "verdictStamped", caseId: def.id, verdict });
    state.rulings.push({ caseId: def.id, verdict, correct });
    if (correct) {
      state.purse.clean += TUNING.wagePerCorrectVerdict;
      out.push({ type: "wageEarned", amount: TUNING.wagePerCorrectVerdict });
    }
    const consequence = def.consequences[verdict];
    for (const [key, delta] of Object.entries(consequence?.hidden ?? {})) {
      state.hidden[key as keyof HiddenState] += delta;
    }
    state.crierSchedule.push(...(consequence?.crier ?? []).map((line) => ({ ...line })));
    out.push({ type: "caseEnded", caseId: def.id });
    state.tilt = 0;
    callNextVisitor(out);
  }

  /** Applies one action; returns a reason when the action is refused. */
  function apply(action: Action, out: CampaignEvent[]): string | void {
    if (state.phase !== "booth" || !state.currentCase) return "No visitor at the booth";
    switch (action.type) {
      case "placeOnPan":
        return moveItem(action.item, action.pan, out);
      case "removeFromPan":
        return moveItem(action.item, "desk", out);
      case "tap":
        return tap(action.item, out);
      case "stamp":
        return stamp(action.verdict, out);
    }
  }

  return {
    get state() {
      return state;
    },
    get events() {
      return events;
    },
    beginDay(day) {
      const dayDef = content.days[day];
      if (!dayDef) throw new Error(`No day file for day ${day}`);
      state = { ...state, day, phase: "booth", queue: [...dayDef.visitors], unlockedVerdicts: verdictsUnlockedOn(day) };
      events = [];
      callNextVisitor(events);
      return events;
    },
    send(action) {
      events = [];
      const refusal = apply(action, events);
      if (refusal) events = [{ type: "actionRefused", action, reason: refusal }];
      return events;
    },
    snapshot() {
      return { version: 1, state: structuredClone(state) };
    },
  };
}

function initialState(): CampaignState {
  return {
    day: 0,
    phase: "booth",
    queue: [],
    currentCase: null,
    desk: [],
    scale: { leftArm: 1, rightArm: 1 },
    tilt: 0,
    unlockedVerdicts: [],
    purse: { clean: TUNING.startingPurse, tainted: 0 },
    hidden: { ...TUNING.startingHidden },
    crierSchedule: [],
    rulings: [],
  };
}
