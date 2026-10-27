// Public vocabulary of the Campaign core. Pure data: no Phaser, no DOM.

export type Verdict = "approve" | "reject" | "fine" | "advice" | "order-to-sell" | "refer";

export type FiqhTag = `R${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14}`;
export type ReviewStatus = "pending review" | "approved" | "revise";

export type Knock = "solid" | "hollow";
export type Pan = "left" | "right";

/** Anything that can lie on the desk or a scale pan. Masses are in man. */
export interface ItemDef {
  id: string;
  kind: "weight" | "goods";
  label: string;
  texture: string;
  /** Texture shown while the item sits in a pan (e.g. a heap of rice instead of the sack). */
  panTexture?: string;
  /** What the visitor claims it weighs. */
  nominalMass: number;
  /** What it really weighs; the scale only ever sees this. */
  trueMass: number;
  /** Weights only: how the item sounds when tapped. */
  knock?: Knock;
}

export interface HiddenState {
  accuracy: number;
  mercy: number;
  integrity: number;
  standing: number;
  bazaarTrust: number;
  breadPriceIndex: number;
  communityFund: number;
  evidence: number;
}

export interface CrierLine {
  day: number;
  line: string;
}

export interface Consequence {
  hidden?: Partial<HiddenState>;
  crier?: CrierLine[];
}

/** One authored Case, in the GDD Appendix A format. */
export interface CaseDef {
  id: string;
  title: string;
  day: number;
  visitor: { name: string; role: string; portrait: string };
  presents: ItemDef[];
  claim: string;
  /** The discrepancy that reveals the cheat; absent for honest cases. */
  tell?: string;
  correctVerdicts: Verdict[];
  consequences: Partial<Record<Verdict, Consequence>>;
  fiqh: { tag: FiqhTag; status: ReviewStatus };
}

export interface DayDef {
  day: number;
  /** Case ids, in the order the visitors arrive. */
  visitors: string[];
}

export interface Content {
  cases: Record<string, CaseDef>;
  days: Record<number, DayDef>;
  officialWeights: ItemDef[];
}

export interface ScaleDef {
  leftArm: number;
  rightArm: number;
}

export interface DeskItem extends ItemDef {
  location: "desk" | Pan;
}

export interface CurrentCase {
  id: string;
  visitor: CaseDef["visitor"];
  claim: string;
}

export interface Ruling {
  caseId: string;
  verdict: Verdict;
  correct: boolean;
}

export interface CampaignState {
  day: number;
  phase: "booth" | "dayEnded";
  queue: string[];
  currentCase: CurrentCase | null;
  desk: DeskItem[];
  scale: ScaleDef;
  /** Beam angle in degrees; positive means the right pan hangs lower. */
  tilt: number;
  unlockedVerdicts: Verdict[];
  purse: { clean: number; tainted: number };
  hidden: HiddenState;
  crierSchedule: CrierLine[];
  rulings: Ruling[];
}

export type Action =
  | { type: "placeOnPan"; item: string; pan: Pan }
  | { type: "removeFromPan"; item: string }
  | { type: "tap"; item: string }
  | { type: "stamp"; verdict: Verdict };

export type CampaignEvent =
  | { type: "visitorArrived"; caseId: string; visitor: CaseDef["visitor"] }
  | { type: "dialogue"; speaker: string; line: string }
  | { type: "scaleTilted"; angle: number }
  | { type: "knock"; item: string; sound: Knock }
  | { type: "verdictStamped"; caseId: string; verdict: Verdict }
  | { type: "wageEarned"; amount: number }
  | { type: "caseEnded"; caseId: string }
  | { type: "dayEnded"; day: number }
  | { type: "actionRefused"; action: Action; reason: string };

export interface Snapshot {
  version: 1;
  state: CampaignState;
}
