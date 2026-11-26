import { ASSET_MANIFEST } from "../assets/manifest";
import { verdictsForCase } from "../core/affordances";
import { TUNING } from "../core/tuning";
import { TOOL_UNLOCK_DAY, VERDICT_UNLOCK_DAY } from "../core/unlocks";
import type { Action, CaseDef, Content, DayDef, ItemDef, RuleDef, Tool, Verdict } from "../core/types";
import officialWeights from "../../content/official-weights.json";
import rules from "../../content/rules.json";

const caseFiles = import.meta.glob<unknown>("../../content/cases/*.json", { eager: true, import: "default" });
const dayFiles = import.meta.glob<unknown>("../../content/days/*.json", { eager: true, import: "default" });

export interface RawContent {
  cases: unknown[];
  days: unknown[];
  officialWeights: unknown;
  rules: unknown;
}

/** Loads every case and day file from content/, refusing any that fail validation. */
export function loadContent(): Content {
  return parseContent({
    cases: Object.values(caseFiles),
    days: Object.values(dayFiles),
    officialWeights,
    rules,
  });
}

const FIQH_TAGS = Array.from({ length: 14 }, (_, i) => `R${i + 1}`);
const REVIEW_STATUSES = ["pending review", "approved", "revise"];
const VERDICTS = Object.keys(VERDICT_UNLOCK_DAY) as Verdict[];
const HIDDEN_VARIABLES = Object.keys(TUNING.startingHidden);
const RULE_TOPICS = ["verdicts", "general", "weights", "adulteration", "loans", "exchange", "contests", "sales", "bribes", "hoarding"];
const ACTION_TYPES: Action["type"][] = [
  "advance", "placeOnPan", "removeFromPan", "swapPans", "tap", "testInBowl", "testOnSlate", "magnify", "compare",
  "question", "inspectWarehouse", "pocketBribe", "returnBribe", "returnPocketed", "stamp", "payExpense", "lend",
  "refuseLoan", "openCompartment", "readNotebook", "setTimePressure",
];

/** Validates raw content against the schema, the unlock rules and the asset manifest. */
export function parseContent(raw: RawContent): Content {
  const errors: string[] = [];

  const ruleDefs: Record<string, RuleDef> = {};
  if (!Array.isArray(raw.rules)) errors.push("rules: expected a list");
  for (const r of Array.isArray(raw.rules) ? raw.rules : []) {
    if (!isRecord(r) || typeof r.id !== "string" || typeof r.text !== "string" || (r.decree !== undefined && typeof r.decree !== "string")) {
      errors.push(`rule ${isRecord(r) ? String(r.id) : "?"}: needs an id and text (and the decree, if any, as text)`);
    } else if (!RULE_TOPICS.includes(r.topic)) errors.push(`rule ${r.id}: unknown topic ${String(r.topic)}`);
    else if (ruleDefs[r.id]) errors.push(`rule ${r.id}: defined twice`);
    else ruleDefs[r.id] = r as RuleDef;
  }

  const days: Record<number, DayDef> = {};
  const ruleDay: Record<string, number> = {};
  for (const d of raw.days) {
    if (!checkDay(d, ruleDefs, errors)) continue;
    if (days[d.day]) errors.push(`day ${d.day}: defined twice`);
    days[d.day] = d;
    for (const rule of d.decrees ?? []) {
      if (ruleDay[rule] !== undefined) errors.push(`day ${d.day}: rule ${rule} was already decreed on day ${ruleDay[rule]}`);
      ruleDay[rule] = Math.min(ruleDay[rule] ?? Infinity, d.day);
    }
  }

  const weights = Array.isArray(raw.officialWeights) ? raw.officialWeights : [];
  if (!Array.isArray(raw.officialWeights)) errors.push("official weights: expected a list");
  weights.forEach((item, i) => checkItem(item, `official weight ${i}`, errors));
  const officialIds = weights.map((item) => (isRecord(item) ? item.id : undefined));

  const parties = new Set<string>();
  for (const c of raw.cases) {
    if (!isRecord(c) || !Array.isArray(c.presents)) continue;
    for (const item of c.presents) {
      if (isRecord(item) && Array.isArray(item.parties)) for (const p of item.parties) if (isRecord(p)) parties.add(p.id);
    }
  }

  const cases: Record<string, CaseDef> = {};
  for (const c of raw.cases) {
    const where = `case ${isRecord(c) && typeof c.id === "string" ? c.id : "?"}`;
    if (!checkCase(c, where, { officialIds, ruleDay, parties }, errors)) continue;
    if (cases[c.id]) errors.push(`${where}: defined twice`);
    else cases[c.id] = c;
  }

  for (const d of Object.values(days)) {
    for (const slot of d.visitors) {
      const id = typeof slot === "string" ? slot : slot.case;
      const c = cases[id];
      if (!c) errors.push(`day ${d.day}: lists unknown case ${id}`);
      else if (c.day !== d.day) errors.push(`day ${d.day}: case ${id} is authored for day ${c.day}`);
    }
  }

  checkStoryFlags(cases, days, errors);

  if (errors.length > 0) throw new Error(`Invalid content:\n${errors.join("\n")}`);
  return { cases, days, officialWeights: weights as ItemDef[], rules: ruleDefs };
}

/** A story flag must be both set by some verdict and read by some day, or it does nothing. */
function checkStoryFlags(cases: Record<string, CaseDef>, days: Record<number, DayDef>, errors: string[]) {
  const set = new Map<string, string>();
  for (const c of Object.values(cases)) {
    for (const consequence of Object.values(c.consequences)) {
      for (const flag of Object.keys(consequence?.flags ?? {})) set.set(flag, c.id);
    }
  }
  const read = new Map<string, number>();
  for (const d of Object.values(days)) {
    for (const slot of [...d.visitors, ...(d.crier ?? [])]) {
      if (typeof slot === "string") continue;
      for (const flag of [slot.ifFlag, slot.unlessFlag]) if (flag) read.set(flag, d.day);
    }
  }
  for (const [flag, caseId] of set) if (!read.has(flag)) errors.push(`case ${caseId}: story flag ${flag} is never read by a day`);
  for (const [flag, day] of read) if (!set.has(flag)) errors.push(`day ${day}: story flag ${flag} is never set by a case`);
}

function checkDay(d: unknown, ruleDefs: Record<string, RuleDef>, errors: string[]): d is DayDef {
  const before = errors.length;
  if (!isRecord(d) || typeof d.day !== "number" || !Array.isArray(d.visitors)) {
    errors.push(`day file: needs a day number and a visitors list`);
    return false;
  }
  const where = `day ${d.day}`;
  for (const slot of d.visitors) {
    const ok =
      typeof slot === "string" ||
      (isRecord(slot) && typeof slot.case === "string" && isConditional(slot));
    if (!ok) errors.push(`${where}: a visitor is a case id or { case, ifFlag?, unlessFlag? }`);
  }
  if (d.crier !== undefined) {
    const ok =
      Array.isArray(d.crier) &&
      d.crier.every((slot: unknown) => typeof slot === "string" || (isRecord(slot) && typeof slot.line === "string" && isConditional(slot)));
    if (!ok) errors.push(`${where}: a Crier line is text or { line, ifFlag?, unlessFlag? }`);
  }
  if (d.decrees !== undefined && !isStringList(d.decrees)) errors.push(`${where}: decrees must be a list of rule ids`);
  for (const rule of isStringList(d.decrees) ? d.decrees : []) {
    if (!ruleDefs[rule]) errors.push(`${where}: decrees unknown rule ${rule}`);
  }
  const request = d.eveningRequest;
  if (request !== undefined) {
    if (
      !isRecord(request) ||
      typeof request.id !== "string" ||
      typeof request.amount !== "number" ||
      !(request.amount > 0) ||
      !["plea", "thanks", "refused"].every((k) => typeof request[k] === "string")
    ) {
      errors.push(`${where}: evening request needs an id, a positive amount, a plea, thanks and refused line`);
    }
    checkPerson(isRecord(request) ? request.from : undefined, `${where} evening request`, errors);
  }
  if (d.notebook !== undefined) {
    if (!isRecord(d.notebook) || !isStringList(d.notebook.pages)) errors.push(`${where}: notebook needs pages`);
    else if (TOOL_UNLOCK_DAY.notebook > d.day) errors.push(`${where}: the notebook is not found until day ${TOOL_UNLOCK_DAY.notebook}`);
  }
  return errors.length === before;
}

interface CaseContext {
  officialIds: unknown[];
  /** The day each rule is decreed. */
  ruleDay: Record<string, number>;
  /** Party ids on any document, for the debtors' ledger. */
  parties: Set<string>;
}

function checkCase(c: unknown, where: string, ctx: CaseContext, errors: string[]): c is CaseDef {
  const before = errors.length;
  if (!isRecord(c)) {
    errors.push(`${where}: not an object`);
    return false;
  }
  for (const field of ["id", "title", "claim"]) {
    if (typeof c[field] !== "string") errors.push(`${where}: missing ${field}`);
  }
  if (c.tell !== undefined && typeof c.tell !== "string") errors.push(`${where}: tell must be text`);
  if (c.explanation !== undefined && typeof c.explanation !== "string") errors.push(`${where}: explanation must be text`);
  // The sunset report explains every wrong verdict, so each case must say why its verdict is right.
  if (typeof c.tell !== "string" && typeof c.explanation !== "string") {
    errors.push(`${where}: needs a tell or an explanation of why its verdict is right`);
  }
  const day = typeof c.day === "number" ? c.day : NaN;
  if (Number.isNaN(day)) errors.push(`${where}: missing day`);
  const needs = (tool: Tool, why: string) => {
    if (TOOL_UNLOCK_DAY[tool] > day) errors.push(`${where}: ${why} needs the ${tool}, not unlocked until day ${TOOL_UNLOCK_DAY[tool]}`);
  };

  checkPerson(c.visitor, `${where} visitor`, errors);
  if (c.companion !== undefined) checkPerson(c.companion, `${where} companion`, errors);

  const items: Record<string, Record<string, any>> = {};
  if (!Array.isArray(c.presents)) errors.push(`${where}: missing presents`);
  else {
    c.presents.forEach((item, i) => checkItem(item, `${where} present ${i}`, errors));
    // Items are looked up by id on the desk, so a present may not share one.
    const seen = new Set(ctx.officialIds);
    for (const item of c.presents) {
      if (!isRecord(item)) continue;
      if (seen.has(item.id)) errors.push(`${where}: item id ${item.id} is already used on the desk`);
      seen.add(item.id);
      items[item.id] = item;
      if (item.bleed !== undefined) needs("waterBowl", `${item.id}'s bleed test`);
      if (item.drop !== undefined) needs("dropSlate", `${item.id}'s drop test`);
      if (item.detail !== undefined) needs("magnifier", `${item.id}'s close-up detail`);
    }
  }

  if (c.scale !== undefined) {
    if (!isRecord(c.scale) || !(c.scale.leftArm > 0) || !(c.scale.rightArm > 0)) {
      errors.push(`${where}: a merchant scale needs positive leftArm and rightArm`);
    }
    needs("panSwap", "a merchant scale");
  }

  if (c.bribe !== undefined) {
    const b = c.bribe;
    if (!isRecord(b) || !(b.amount > 0) || typeof b.giver !== "string" || !VERDICTS.includes(b.favours) || !(b.returnBy >= day)) {
      errors.push(`${where}: a bribe needs a positive amount, a giver, the verdict it favours and a returnBy day`);
    }
    needs("drawer", "a bribe pouch");
  }

  if (c.warehouse !== undefined) {
    const w = c.warehouse;
    if (!isRecord(w) || (w.kind !== "grain" && w.kind !== "silk") || typeof w.note !== "string") {
      errors.push(`${where}: a warehouse needs a kind (grain or silk) and a note`);
    } else checkTexture(w.background, `${where} warehouse background`, errors);
    needs("warrant", "a warehouse");
  }

  for (const [i, reaction] of (Array.isArray(c.reactions) ? c.reactions : []).entries()) {
    if (!isRecord(reaction) || !ACTION_TYPES.includes(reaction.on) || typeof reaction.line !== "string") {
      errors.push(`${where} reaction ${i}: needs an action type and a line`);
    }
  }

  const checkEvidence = (id: unknown, at: string) => {
    if (typeof id !== "string") return errors.push(`${at}: evidence must be an id`);
    const [kind, rest] = id.includes(":") ? [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)] : ["", id];
    if (kind === "rule") {
      if (ctx.ruleDay[rest] === undefined) errors.push(`${at}: rule ${rest} is never decreed`);
      else if (ctx.ruleDay[rest]! > day) errors.push(`${at}: rule ${rest} is not decreed until day ${ctx.ruleDay[rest]}`);
    } else if (kind === "registry") {
      needs("sealRegistry", `evidence ${id}`);
      checkTexture(`seal-${rest}`, `${at} registry seal`, errors);
    } else if (kind === "ledger") {
      needs("debtorsLedger", `evidence ${id}`);
      if (!ctx.parties.has(rest)) errors.push(`${at}: no contract names party ${rest}`);
    } else if (kind === "") {
      const [itemId, clauseId] = rest.split("#");
      const item = items[itemId!] ?? (ctx.officialIds.includes(itemId) ? {} : undefined);
      if (!item) errors.push(`${at}: no item ${itemId} on the desk`);
      else if (clauseId !== undefined && !(item.clauses ?? []).some((cl: any) => cl.id === clauseId)) {
        errors.push(`${at}: ${itemId} has no clause ${clauseId}`);
      }
    } else errors.push(`${at}: unknown evidence ${id}`);
  };
  for (const [i, d] of (Array.isArray(c.discrepancies) ? c.discrepancies : []).entries()) {
    const at = `${where} discrepancy ${isRecord(d) && typeof d.id === "string" ? d.id : i}`;
    if (!isRecord(d) || typeof d.id !== "string" || typeof d.note !== "string" || !Array.isArray(d.between) || d.between.length !== 2) {
      errors.push(`${at}: needs an id, a note and two evidence ids`);
      continue;
    }
    needs("compare", "a discrepancy");
    d.between.forEach((e: unknown) => checkEvidence(e, at));
    for (const line of Array.isArray(d.exchange) ? d.exchange : []) checkLine(line, `${at} exchange`, errors);
  }

  if (!isStringList(c.correctVerdicts) || c.correctVerdicts.length === 0) {
    errors.push(`${where}: needs at least one correct verdict`);
  }
  const consequences = isRecord(c.consequences) ? c.consequences : {};
  if (!isRecord(c.consequences)) errors.push(`${where}: missing consequences`);
  const referenced = [...(isStringList(c.correctVerdicts) ? c.correctVerdicts : []), ...Object.keys(consequences)];
  for (const verdict of referenced) {
    if (!VERDICTS.includes(verdict as Verdict)) errors.push(`${where}: unknown verdict ${verdict}`);
    else if (VERDICT_UNLOCK_DAY[verdict as Verdict] > day) {
      errors.push(`${where}: verdict ${verdict} is not unlocked until day ${VERDICT_UNLOCK_DAY[verdict as Verdict]}`);
    }
  }
  // Every stamp the player could wrongly use must say what it does, so no ruling is silently free.
  const correct = isStringList(c.correctVerdicts) ? c.correctVerdicts : [];
  if (!Number.isNaN(day)) {
    for (const verdict of verdictsForCase({ warehouse: c.warehouse }, day)) {
      if (verdict !== "refer" && !correct.includes(verdict) && !(verdict in consequences)) {
        errors.push(`${where}: wrong verdict ${verdict} needs an explicit consequence ({} for none)`);
      }
    }
  }
  if (isStringList(c.correctVerdicts) && c.correctVerdicts.includes("advice") && typeof c.advice !== "string") {
    errors.push(`${where}: Reject with advice is correct, so the case needs the advice text`);
  }

  for (const [verdict, consequence] of Object.entries(consequences)) {
    checkConsequence(consequence, `${where} ${verdict} consequence`, day, errors);
  }

  const fiqh = isRecord(c.fiqh) ? c.fiqh : {};
  const tags = Array.isArray(fiqh.tag) ? fiqh.tag : [fiqh.tag];
  if (tags.length === 0 || !tags.every((t) => FIQH_TAGS.includes(t))) errors.push(`${where}: fiqh tag must be one of R1–R14`);
  if (!REVIEW_STATUSES.includes(fiqh.status as string)) {
    errors.push(`${where}: missing review status (${REVIEW_STATUSES.join(" / ")})`);
  }
  return errors.length === before;
}

function checkConsequence(consequence: unknown, where: string, caseDay: number, errors: string[]) {
  if (!isRecord(consequence)) {
    errors.push(`${where}: not an object`);
    return;
  }
  const hidden = consequence.hidden ?? {};
  if (!isRecord(hidden)) errors.push(`${where}: hidden must map variables to numbers`);
  else {
    for (const [key, delta] of Object.entries(hidden)) {
      if (!HIDDEN_VARIABLES.includes(key)) errors.push(`${where}: unknown hidden variable ${key}`);
      else if (typeof delta !== "number") errors.push(`${where}: hidden ${key} must be a number`);
    }
  }
  const crier = consequence.crier ?? [];
  if (!Array.isArray(crier)) errors.push(`${where}: crier must be a list`);
  else {
    for (const entry of crier) {
      if (!isRecord(entry) || typeof entry.line !== "string" || typeof entry.day !== "number") {
        errors.push(`${where}: each Crier line needs a day and a line`);
      } else if (!(entry.day > caseDay)) {
        errors.push(`${where}: a Crier line must fall after day ${caseDay}`);
      }
    }
  }
  if (consequence.citation !== undefined && typeof consequence.citation !== "boolean") {
    errors.push(`${where}: citation must be true or false`);
  }
  if (consequence.reply !== undefined) checkLine(consequence.reply, `${where} reply`, errors);
  if (consequence.flags !== undefined) {
    if (!isRecord(consequence.flags) || !Object.values(consequence.flags).every((v) => typeof v === "boolean")) {
      errors.push(`${where}: flags must map names to true or false`);
    }
  }
  const bread = consequence.breadPrice;
  if (bread !== undefined && (!isRecord(bread) || typeof bread.delta !== "number" || !(bread.days > 0))) {
    errors.push(`${where}: breadPrice needs a delta and a positive number of days`);
  }
}

function checkPerson(person: unknown, where: string, errors: string[]) {
  if (!isRecord(person) || typeof person.name !== "string" || typeof person.role !== "string") {
    errors.push(`${where}: needs a name and role`);
    return;
  }
  checkTexture(person.portrait, `${where} portrait`, errors);
}

function checkLine(line: unknown, where: string, errors: string[]) {
  if (!isRecord(line) || typeof line.speaker !== "string" || typeof line.line !== "string") {
    errors.push(`${where}: a line needs a speaker and text`);
    return;
  }
  if (line.portrait !== undefined) checkTexture(line.portrait, `${where} portrait`, errors);
}

function checkItem(item: unknown, where: string, errors: string[]) {
  if (!isRecord(item)) {
    errors.push(`${where}: not an object`);
    return;
  }
  const name = typeof item.id === "string" ? `${where} (${item.id})` : where;
  if (typeof item.id !== "string") errors.push(`${where}: missing id`);
  else if (item.id.includes("#") || item.id.includes(":")) errors.push(`${name}: ids may not contain # or :`);
  if (!["weight", "goods", "document"].includes(item.kind)) errors.push(`${name}: kind must be weight, goods or document`);
  if (typeof item.label !== "string") errors.push(`${name}: missing label`);
  if (item.kind !== "document") {
    for (const mass of ["nominalMass", "trueMass"]) {
      if (typeof item[mass] !== "number" || !(item[mass] > 0)) errors.push(`${name}: ${mass} must be a positive number`);
    }
  }
  if (item.kind === "weight" && item.knock !== "solid" && item.knock !== "hollow") {
    errors.push(`${name}: a weight needs a knock (solid or hollow)`);
  }
  if (item.bleed !== undefined && item.bleed !== "slow" && item.bleed !== "fast") errors.push(`${name}: bleed must be slow or fast`);
  if (item.drop !== undefined && item.drop !== "holding" && item.drop !== "running") {
    errors.push(`${name}: drop must be holding or running`);
  }
  if (item.detail !== undefined) {
    if (!isRecord(item.detail) || typeof item.detail.note !== "string") errors.push(`${name}: detail needs a note`);
    else if (item.detail.texture !== undefined) checkTexture(item.detail.texture, `${name} detail`, errors);
  }
  if (item.seal !== undefined) {
    if (!isRecord(item.seal) || typeof item.seal.guild !== "string" || typeof item.seal.forged !== "boolean") {
      errors.push(`${name}: a seal needs a guild and forged: true/false`);
    } else checkTexture(`seal-${item.seal.guild}${item.seal.forged ? "_forged" : ""}`, `${name} seal`, errors);
  }
  if (item.kind === "document") {
    if (typeof item.heading !== "string" || !isStringList(item.lines)) errors.push(`${name}: a document needs a heading and lines`);
    for (const clause of Array.isArray(item.clauses) ? item.clauses : []) {
      if (!isRecord(clause) || typeof clause.id !== "string" || typeof clause.text !== "string") {
        errors.push(`${name}: each clause needs an id and text`);
      }
    }
    for (const party of Array.isArray(item.parties) ? item.parties : []) {
      if (!isRecord(party) || typeof party.id !== "string" || typeof party.name !== "string") {
        errors.push(`${name}: each party needs an id and a name`);
      }
    }
  }
  checkTexture(item.texture, `${name} texture`, errors);
  if (item.panTexture !== undefined) checkTexture(item.panTexture, `${name} panTexture`, errors);
}

function checkTexture(key: unknown, where: string, errors: string[]) {
  if (typeof key !== "string" || !(key in ASSET_MANIFEST)) {
    errors.push(`${where}: texture key ${String(key)} is not in the asset manifest`);
  }
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isConditional(slot: Record<string, any>) {
  return [slot.ifFlag, slot.unlessFlag].every((f) => f === undefined || typeof f === "string");
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}
