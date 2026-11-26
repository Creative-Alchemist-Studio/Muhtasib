import { describe, expect, it } from "vitest";
import { ASSET_MANIFEST } from "../assets/manifest";
import { loadContent, parseContent, type RawContent } from "./load";
import abbas from "../../content/cases/1-3.json";
import day1File from "../../content/days/day-1.json";
import officialWeights from "../../content/official-weights.json";
import rules from "../../content/rules.json";

// Day 1 trimmed to the one case these fixtures load.
const day1 = { ...day1File, visitors: ["1-3"] };

function withCase(edit: (c: any) => void): RawContent {
  const c = structuredClone(abbas);
  edit(c);
  return { cases: [c], days: [day1], officialWeights, rules };
}

describe("Content validation", () => {
  it("every case and day file passes the schema, and every texture key it uses is in the asset manifest", () => {
    const content = loadContent();

    expect(Object.keys(content.cases)).toContain("1-3");
    const textures = [
      ...Object.values(content.cases).flatMap((c) => [
        c.visitor.portrait,
        ...c.presents.flatMap((item) => [item.texture, item.panTexture ?? item.texture]),
      ]),
      ...content.officialWeights.map((item) => item.texture),
    ];
    for (const key of textures) expect(ASSET_MANIFEST).toHaveProperty([key]);
  });

  it("refuses a case whose texture key is not in the asset manifest", () => {
    const raw = withCase((c) => (c.presents[1].texture = "weight-stone_typo"));

    expect(() => parseContent(raw)).toThrow(/1-3.*weight-stone_typo/);
  });

  it("refuses a case whose correct verdict is not unlocked on its day", () => {
    const raw = withCase((c) => (c.correctVerdicts = ["refer"]));

    expect(() => parseContent(raw)).toThrow(/1-3.*refer.*day 3/);
  });

  it("refuses a case without a fiqh tag from R1–R14 and a review status", () => {
    expect(() => parseContent(withCase((c) => (c.fiqh.tag = "R15")))).toThrow(/1-3.*fiqh/);
    expect(() => parseContent(withCase((c) => delete c.fiqh.status))).toThrow(/1-3.*review status/);
  });

  it("refuses a weight without a mass, and a day that lists an unknown case", () => {
    expect(() => parseContent(withCase((c) => delete c.presents[1].trueMass))).toThrow(/abbas-stone.*trueMass/);

    const raw: RawContent = { cases: [abbas], days: [{ day: 1, visitors: ["1-3", "9-9"] }], officialWeights, rules };
    expect(() => parseContent(raw)).toThrow(/day 1.*9-9/);
  });

  it("refuses consequences that name an unknown hidden variable or a malformed Crier line", () => {
    expect(() => parseContent(withCase((c) => (c.consequences.approve.hidden = { bazarTrust: -1 })))).toThrow(
      /1-3.*bazarTrust/,
    );
    expect(() => parseContent(withCase((c) => (c.consequences.approve.crier[0].day = 1)))).toThrow(
      /1-3.*Crier.*after day 1/,
    );
    expect(() => parseContent(withCase((c) => delete c.consequences.approve.crier[0].line))).toThrow(/1-3.*Crier/);
  });

  it("refuses duplicate case ids, and item ids that clash with the official weights", () => {
    expect(() => parseContent({ cases: [abbas, abbas], days: [day1], officialWeights, rules })).toThrow(/case 1-3.*twice/);
    expect(() => parseContent({ cases: [abbas], days: [day1, day1], officialWeights, rules })).toThrow(/day 1.*twice/);
    expect(() => parseContent(withCase((c) => (c.presents[1].id = "official-1-man")))).toThrow(
      /1-3.*official-1-man.*already/,
    );
  });

  it("refuses a Day 1 case that needs the water bowl or drop slate, which arrive on Day 2", () => {
    expect(() => parseContent(withCase((c) => ((c.presents[0] as any).bleed = "fast")))).toThrow(/1-3.*waterBowl.*day 2/);
    expect(() => parseContent(withCase((c) => ((c.presents[0] as any).drop = "running")))).toThrow(/1-3.*dropSlate.*day 2/);
  });

  it("refuses a case whose evidence names a rule not yet decreed on its day", () => {
    const raw = withCase((c) => ((c as any).discrepancies = [{ id: "x", between: ["abbas-stone", "rule:loan-benefit"], note: "n" }]));
    expect(() => parseContent(raw)).toThrow(/1-3.*loan-benefit.*never decreed/);
  });

  it("refuses a case that leaves a wrong verdict without an explicit consequence ({} means none)", () => {
    expect(() => parseContent(withCase((c) => delete (c.consequences as any).reject))).toThrow(/1-3.*reject.*explicit consequence/);
    expect(() => parseContent(withCase((c) => ((c.consequences as any).reject = {})))).not.toThrow();
  });

  it("refuses a story flag that is set but never read, or read but never set", () => {
    expect(() => parseContent(withCase((c) => ((c.consequences.fine as any).flags = { abbasHumbled: true })))).toThrow(
      /1-3.*abbasHumbled.*never read/,
    );
    const reads = { ...day1, visitors: [{ case: "1-3", ifFlag: "abbasHumbled" }] };
    expect(() => parseContent({ cases: [abbas], days: [reads], officialWeights, rules })).toThrow(/day 1.*abbasHumbled.*never set/);
  });

  it("refuses a case that cannot say why its verdict is right: it needs a tell or an explanation", () => {
    expect(() => parseContent(withCase((c) => delete (c as any).tell))).toThrow(/1-3.*explanation/);
    expect(() => parseContent(withCase((c) => {
      delete (c as any).tell;
      (c as any).explanation = "سنگ درست است.";
    }))).not.toThrow();
  });
});

