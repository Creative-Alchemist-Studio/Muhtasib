import { ASSET_MANIFEST } from "../assets/manifest";
import { TUNING } from "../core/tuning";
import { VERDICT_UNLOCK_DAY } from "../core/unlocks";
import type { CaseDef, Content, DayDef, ItemDef, Verdict } from "../core/types";
import officialWeights from "../../content/official-weights.json";

const caseFiles = import.meta.glob<unknown>("../../content/cases/*.json", { eager: true, import: "default" });
const dayFiles = import.meta.glob<unknown>("../../content/days/*.json", { eager: true, import: "default" });

export interface RawContent {
  cases: unknown[];
  days: unknown[];
  officialWeights: unknown;
}

/** Loads every case and day file from content/, refusing any that fail validation. */
export function loadContent(): Content {
  return parseContent({
    cases: Object.values(caseFiles),
    days: Object.values(dayFiles),
    officialWeights,
  });
}

const FIQH_TAGS = Array.from({ length: 14 }, (_, i) => `R${i + 1}`);
const REVIEW_STATUSES = ["pending review", "approved", "revise"];
const VERDICTS = Object.keys(VERDICT_UNLOCK_DAY) as Verdict[];
const HIDDEN_VARIABLES = Object.keys(TUNING.startingHidden);

/** Validates raw content against the schema, the unlock rules and the asset manifest. */
export function parseContent(raw: RawContent): Content {
  const errors: string[] = [];
  const cases: Record<string, CaseDef> = {};
  const days: Record<number, DayDef> = {};

  const weights = Array.isArray(raw.officialWeights) ? raw.officialWeights : [];
  if (!Array.isArray(raw.officialWeights)) errors.push("official weights: expected a list");
  weights.forEach((item, i) => checkItem(item, `official weight ${i}`, errors));
  const officialIds = weights.map((item) => (isRecord(item) ? item.id : undefined));

  for (const c of raw.cases) {
    const where = `case ${isRecord(c) && typeof c.id === "string" ? c.id : "?"}`;
    if (!checkCase(c, where, officialIds, errors)) continue;
    if (cases[c.id]) errors.push(`${where}: defined twice`);
    else cases[c.id] = c;
  }

  for (const d of raw.days) {
    if (!isRecord(d) || typeof d.day !== "number" || !isStringList(d.visitors)) {
      errors.push(`day file: needs a day number and a visitors list`);
      continue;
    }
    for (const id of d.visitors) {
      const c = cases[id];
      if (!c) errors.push(`day ${d.day}: lists unknown case ${id}`);
      else if (c.day !== d.day) errors.push(`day ${d.day}: case ${id} is authored for day ${c.day}`);
    }
    if (days[d.day]) errors.push(`day ${d.day}: defined twice`);
    days[d.day] = d as unknown as DayDef;
  }

  if (errors.length > 0) throw new Error(`Invalid content:\n${errors.join("\n")}`);
  return { cases, days, officialWeights: weights as ItemDef[] };
}

function checkCase(c: unknown, where: string, officialIds: unknown[], errors: string[]): c is CaseDef {
  const before = errors.length;
  if (!isRecord(c)) {
    errors.push(`${where}: not an object`);
    return false;
  }
  for (const field of ["id", "title", "claim"]) {
    if (typeof c[field] !== "string") errors.push(`${where}: missing ${field}`);
  }
  if (c.tell !== undefined && typeof c.tell !== "string") errors.push(`${where}: tell must be text`);
  const day = typeof c.day === "number" ? c.day : NaN;
  if (Number.isNaN(day)) errors.push(`${where}: missing day`);

  const visitor = c.visitor;
  if (!isRecord(visitor) || typeof visitor.name !== "string" || typeof visitor.role !== "string") {
    errors.push(`${where}: visitor needs a name and role`);
  } else {
    checkTexture(visitor.portrait, `${where} visitor portrait`, errors);
  }

  if (!Array.isArray(c.presents)) errors.push(`${where}: missing presents`);
  else {
    c.presents.forEach((item, i) => checkItem(item, `${where} present ${i}`, errors));
    // Items are looked up by id on the desk, so a present may not share one.
    const seen = new Set(officialIds);
    for (const item of c.presents) {
      if (!isRecord(item)) continue;
      if (seen.has(item.id)) errors.push(`${where}: item id ${item.id} is already used on the desk`);
      seen.add(item.id);
    }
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

  for (const [verdict, consequence] of Object.entries(consequences)) {
    checkConsequence(consequence, `${where} ${verdict} consequence`, day, errors);
  }

  const fiqh = isRecord(c.fiqh) ? c.fiqh : {};
  if (!FIQH_TAGS.includes(fiqh.tag as string)) errors.push(`${where}: fiqh tag must be one of R1–R14`);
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
}

function checkItem(item: unknown, where: string, errors: string[]) {
  if (!isRecord(item)) {
    errors.push(`${where}: not an object`);
    return;
  }
  const name = typeof item.id === "string" ? `${where} (${item.id})` : where;
  if (typeof item.id !== "string") errors.push(`${where}: missing id`);
  if (item.kind !== "weight" && item.kind !== "goods") errors.push(`${name}: kind must be weight or goods`);
  if (typeof item.label !== "string") errors.push(`${name}: missing label`);
  for (const mass of ["nominalMass", "trueMass"]) {
    if (typeof item[mass] !== "number" || !(item[mass] > 0)) errors.push(`${name}: ${mass} must be a positive number`);
  }
  if (item.kind === "weight" && item.knock !== "solid" && item.knock !== "hollow") {
    errors.push(`${name}: a weight needs a knock (solid or hollow)`);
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

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}
