// Public vocabulary of the Campaign core. Pure data: no Phaser, no DOM.

export type Verdict = "approve" | "reject" | "fine" | "advice" | "order-to-sell" | "refer";

/** Desk tools that arrive on a fixed day (GDD §5.1). Verdict stamps are unlocked separately. */
export type Tool =
  | "scale"
  | "rulebook"
  | "waterBowl"
  | "dropSlate"
  | "panSwap"
  | "compare"
  | "magnifier"
  | "sealRegistry"
  | "debtorsLedger"
  | "drawer"
  | "warrant"
  | "notebook";

export type FiqhTag = `R${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14}`;
export type ReviewStatus = "pending review" | "approved" | "revise";

export type Knock = "solid" | "hollow";
export type Pan = "left" | "right";
export type Bleed = "slow" | "fast";
export type Drop = "holding" | "running";

export type Phase = "morning" | "booth" | "noon" | "evening" | "ended";
export type Ending = "dismissed" | "empty-table" | "act1-end";

/** Home events the view words itself. */
export type StoryBeat = "bibiFallsIll" | "bibiRecovers" | "golnarMissesSchool" | "golnarLeavesSchool";

export type RuleTopic = "verdicts" | "general" | "weights" | "adulteration" | "loans" | "exchange" | "contests" | "sales" | "bribes" | "hoarding";

export interface Person {
  name: string;
  role: string;
  portrait: string;
}

/** A spoken line. `portrait` swaps the speaker's expression while it is said. */
export interface Line {
  speaker: string;
  line: string;
  portrait?: string;
}

export interface Clause {
  id: string;
  text: string;
  /** Small script in the margin, easy to miss. */
  margin?: boolean;
}

/** A name on a contract; the debtors' ledger cross-references these by id. */
export interface Party {
  id: string;
  name: string;
}

/** A seal impression. `guild` is the registry key: its texture is `seal-<guild>` (`_forged` for a forgery). */
export interface Seal {
  guild: string;
  forged: boolean;
}

/** Anything that can lie on the desk. Masses are in man. */
export interface ItemDef {
  id: string;
  kind: "weight" | "goods" | "document";
  label: string;
  texture: string;
  /** Texture shown while the item sits in a pan (e.g. a heap of rice instead of the sack). */
  panTexture?: string;
  /** What the visitor claims it weighs (weights and goods). */
  nominalMass?: number;
  /** What it really weighs; the scale only ever sees this. */
  trueMass?: number;
  /** Weights only: how the item sounds when tapped. */
  knock?: Knock;
  /** Water-bowl profile (saffron): genuine threads bleed slowly, dyed ones at once. */
  bleed?: Bleed;
  /** Drop-slate profile (milk): pure milk holds its shape, watered milk runs. */
  drop?: Drop;
  /** What the magnifier shows up close. */
  detail?: { texture?: string; note: string };
  seal?: Seal;
  // Documents
  heading?: string;
  lines?: string[];
  clauses?: Clause[];
  parties?: Party[];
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
  /** The supervisor flags this verdict at day's end. */
  citation?: boolean;
  /** What a visitor says once the stamp lands. */
  reply?: Line;
  flags?: Record<string, boolean>;
  /** A temporary Bread Price Index change, starting the next day. */
  breadPrice?: { delta: number; days: number };
}

/** Two pieces of evidence that conflict, and the exchange questioning opens. */
export interface Discrepancy {
  id: string;
  /** Evidence ids: an item, `<item>#<clause>`, `rule:<id>`, `registry:<guild>` or `ledger:<party>`. */
  between: [string, string];
  note: string;
  exchange?: Line[];
}

/** A line the visitor says the nth time the player does something (the Day 1 tutorial). */
export interface Reaction {
  on: Action["type"];
  nth?: number;
  line: string;
}

/** One authored Case, in the GDD Appendix A format. */
export interface CaseDef {
  id: string;
  title: string;
  day: number;
  visitor: Person;
  companion?: Person;
  presents: ItemDef[];
  claim: string;
  /** The discrepancy that reveals the cheat; absent for honest cases. */
  tell?: string;
  /** Why the correct verdict is right, for the sunset report; needed when there is no tell. */
  explanation?: string;
  reactions?: Reaction[];
  /** A merchant's own hand balance, with its arm lengths. */
  scale?: ScaleDef;
  discrepancies?: Discrepancy[];
  bribe?: { amount: number; giver: string; favours: Verdict; returnBy: number };
  warehouse?: { kind: "grain" | "silk"; background: string; note: string };
  /** The lawful alternative shown with Reject with advice. */
  advice?: string;
  correctVerdicts: Verdict[];
  consequences: Partial<Record<Verdict, Consequence>>;
  fiqh: { tag: FiqhTag | FiqhTag[]; status: ReviewStatus };
}

/** Present only when a story flag is (or is not) set. */
export interface Conditional {
  ifFlag?: string;
  unlessFlag?: string;
}

export type VisitorSlot = string | ({ case: string } & Conditional);
export type CrierSlot = string | ({ line: string } & Conditional);

/** Someone at Yusuf's door in the evening asking for a qard al-hasan. */
export interface LoanRequest {
  id: string;
  from: Person;
  amount: number;
  plea: string;
  thanks: string;
  refused: string;
}

export interface DayDef {
  day: number;
  /** Case ids, in the order the visitors arrive; a slot may depend on a story flag. */
  visitors: VisitorSlot[];
  /** Story hooks: rumours, prices, weather; a line may depend on a story flag. */
  crier?: CrierSlot[];
  /** Rule ids the Crier announces; each adds a page to the rulebook. */
  decrees?: string[];
  eveningRequest?: LoanRequest;
  notebook?: { pages: string[] };
}

export interface RuleDef {
  id: string;
  topic: RuleTopic;
  text: string;
  /** What the Crier says when the decree is announced; a page without one is added quietly. */
  decree?: string;
}

export interface Content {
  cases: Record<string, CaseDef>;
  days: Record<number, DayDef>;
  officialWeights: ItemDef[];
  rules: Record<string, RuleDef>;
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
  visitor: Person;
  companion?: Person;
  claim: string;
}

/** A wrong verdict, as the supervisor's sunset report lists it. */
export interface Mistake {
  caseId: string;
  verdict: Verdict;
  correct: Verdict[];
}

export interface Ruling {
  day: number;
  caseId: string;
  verdict: Verdict;
  correct: boolean;
}

export interface CrierEntry {
  kind: "consequence" | "decree" | "news";
  line: string;
}

export type ExpenseId = "rent" | "bread" | "oil" | "medicine" | "school";

export interface Expense {
  id: ExpenseId;
  cost: number;
  paid: boolean;
  /** How a payment was split, so it can be taken back exactly. */
  paidWith?: { clean: number; tainted: number };
}

export interface FamilyMember {
  hunger: number;
  cold: number;
  sickness: number;
}

export type FamilyId = "soraya" | "golnar" | "bibi";

export interface PocketedBribe {
  caseId: string;
  giver: string;
  amount: number;
  returnBy: number;
  returned: boolean;
}

export interface CampaignState {
  day: number;
  phase: Phase;
  ending: Ending | null;
  timePressure: boolean;
  /** Daylight spent today; sunset comes at TUNING.daylight. */
  time: number;
  noonTaken: boolean;
  servedToday: number;
  visitorsToday: number;
  morning: { lines: CrierEntry[] } | null;
  queue: string[];
  currentCase: CurrentCase | null;
  desk: DeskItem[];
  scale: ScaleDef;
  /** Beam angle in degrees; positive means the right pan hangs lower. */
  tilt: number;
  revealed: string[];
  questioned: string[];
  actionCounts: Record<string, number>;
  atWarehouse: boolean;
  pouch: { amount: number; giver: string } | null;
  unlocked: { verdicts: Verdict[]; tools: Tool[]; rules: string[] };
  purse: { clean: number; tainted: number };
  hidden: HiddenState;
  family: Record<FamilyId, FamilyMember>;
  bibiIll: boolean;
  flags: Record<string, boolean | number>;
  crierSchedule: CrierLine[];
  /** Hidden-state changes that land at the start of a later day. */
  scheduledEffects: { day: number; hidden: Partial<HiddenState> }[];
  rulings: Ruling[];
  wagesToday: number;
  citationsToday: string[];
  citations: number;
  bribes: PocketedBribe[];
  loans: { to: string; amount: number; day: number }[];
  allies: string[];
  /** Names from every contract seen so far, for the debtors' ledger. */
  ledgerNames: { id: string; name: string; cases: string[] }[];
  evening: { expenses: Expense[]; request: LoanRequest | null; requestAnswered: boolean } | null;
  notebook: "hidden" | "found" | "read";
}

export type Action =
  | { type: "advance" }
  | { type: "placeOnPan"; item: string; pan: Pan }
  | { type: "removeFromPan"; item: string }
  | { type: "swapPans" }
  | { type: "tap"; item: string }
  | { type: "testInBowl"; item: string }
  | { type: "testOnSlate"; item: string }
  | { type: "magnify"; item: string }
  | { type: "compare"; a: string; b: string }
  | { type: "question"; discrepancy: string }
  | { type: "inspectWarehouse" }
  | { type: "pocketBribe" }
  | { type: "returnBribe" }
  | { type: "returnPocketed"; caseId: string }
  | { type: "stamp"; verdict: Verdict }
  | { type: "payExpense"; expense: ExpenseId; pay: boolean }
  | { type: "lend" }
  | { type: "refuseLoan" }
  | { type: "openCompartment" }
  | { type: "readNotebook" }
  | { type: "setTimePressure"; on: boolean };

export type CampaignEvent =
  | { type: "dayBegan"; day: number }
  | { type: "crier"; kind: CrierEntry["kind"]; line: string }
  | { type: "rulebookPage"; rule: string }
  | { type: "visitorArrived"; caseId: string; visitor: Person; companion?: Person }
  | { type: "dialogue"; speaker: string; line: string; portrait?: string }
  | { type: "scaleTilted"; angle: number }
  | { type: "pansSwapped" }
  | { type: "knock"; item: string; sound: Knock }
  | { type: "bleed"; item: string; profile: Bleed | "none" }
  | { type: "drop"; item: string; profile: Drop | "none" }
  | { type: "magnified"; item: string; texture?: string; note: string | null }
  | { type: "discrepancyRevealed"; id: string; between: [string, string]; note: string }
  | { type: "sealMatched"; item: string; guild: string }
  | { type: "noConflict"; between: [string, string] }
  | { type: "warehouseOpened"; caseId: string }
  | { type: "bribeOffered"; amount: number; giver: string }
  | { type: "bribePocketed"; amount: number }
  | { type: "bribeReturned"; amount: number; caseId: string }
  | { type: "verdictStamped"; caseId: string; verdict: Verdict }
  | { type: "advice"; line: string }
  | { type: "wageEarned"; amount: number }
  | { type: "caseEnded"; caseId: string }
  | { type: "timeAdvanced"; time: number }
  | { type: "noonBreak" }
  | { type: "sentHome"; caseIds: string[] }
  | { type: "dayEnded"; day: number; wages: number; citations: string[]; docked: number; mistakes: Mistake[] }
  | { type: "eveningBegan"; day: number }
  | { type: "expenseChanged"; expense: ExpenseId; paid: boolean }
  | { type: "loanGranted"; to: string; amount: number }
  | { type: "loanRefused"; to: string }
  | { type: "storyBeat"; id: StoryBeat }
  | { type: "notebookFound" }
  | { type: "notebookRead"; pages: string[] }
  | { type: "timePressureChanged"; on: boolean }
  | { type: "endingReached"; ending: Ending }
  | { type: "actionRefused"; action: Action; reason: string };

export interface Snapshot {
  version: 2;
  state: CampaignState;
}
