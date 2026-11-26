import { describe, expect, it } from "vitest";
import { TUNING } from "./tuning";
import { atBooth, atCase, rule } from "../test/play";
import type { CampaignEvent } from "./types";

const ofType = <T extends CampaignEvent["type"]>(events: CampaignEvent[], type: T) =>
  events.filter((e): e is Extract<CampaignEvent, { type: T }> => e.type === type);

describe("Case 3-4, the Kind Landlord: compare and questioning", () => {
  it("comparing the margin clause with the 'any stipulated benefit' rule reveals the discrepancy", () => {
    const campaign = atCase(3, "3-4");

    const events = campaign.send({ type: "compare", a: "naser-deed#margin", b: "rule:loan-benefit" });

    expect(ofType(events, "discrepancyRevealed")).toEqual([
      expect.objectContaining({ id: "samad-lease", between: ["naser-deed#margin", "rule:loan-benefit"] }),
    ]);
    expect(campaign.state.revealed).toEqual(["samad-lease"]);
  });

  it("the pair matches in either order", () => {
    const campaign = atCase(3, "3-4");

    const events = campaign.send({ type: "compare", a: "rule:loan-benefit", b: "naser-deed#margin" });

    expect(ofType(events, "discrepancyRevealed")[0]?.id).toBe("samad-lease");
  });

  it("an unauthored pair reports no conflict", () => {
    const campaign = atCase(3, "3-4");

    const events = campaign.send({ type: "compare", a: "naser-deed", b: "rule:honest-measure" });

    expect(ofType(events, "noConflict")).toHaveLength(1);
    expect(campaign.state.revealed).toEqual([]);
  });

  it("refuses evidence that is not on the desk or in the rulebook yet", () => {
    const campaign = atCase(3, "3-4");

    expect(campaign.send({ type: "compare", a: "naser-deed#margin", b: "rule:bribes" })[0]?.type).toBe("actionRefused");
    expect(campaign.send({ type: "compare", a: "abbas-stone", b: "rule:loan-benefit" })[0]?.type).toBe("actionRefused");
  });

  it("a revealed discrepancy opens the authored exchange, which adds Evidence; it can only be asked once", () => {
    const campaign = atCase(3, "3-4");
    expect(campaign.send({ type: "question", discrepancy: "samad-lease" })[0]?.type).toBe("actionRefused");
    campaign.send({ type: "compare", a: "naser-deed#margin", b: "rule:loan-benefit" });

    const events = campaign.send({ type: "question", discrepancy: "samad-lease" });

    expect(ofType(events, "dialogue").map((e) => e.speaker)).toEqual(["ناصر", "حاج صمد", "حاج صمد"]);
    expect(ofType(events, "dialogue")[2]?.portrait).toBe("haj-samad_cold-smile");
    expect(campaign.state.hidden.evidence).toBe(1);
    expect(campaign.send({ type: "question", discrepancy: "samad-lease" })[0]?.type).toBe("actionRefused");
  });

  it("questioning is optional: Reject is correct without it", () => {
    const campaign = atCase(3, "3-4");

    const events = rule(campaign, "reject");

    expect(ofType(events, "wageEarned")).toHaveLength(1);
    expect(ofType(events, "dialogue")[0]?.line).toContain("چای");
  });

  it("Approve schedules the Day 6 Crier line about Naser's shop", () => {
    const campaign = atCase(3, "3-4");

    rule(campaign, "approve");

    expect(campaign.state.crierSchedule).toContainEqual({ day: 6, line: expect.stringContaining("ناصر") });
  });
});

describe("Compare mode", () => {
  it("arrives on Day 3 with the first documents; before that it is not on the desk", () => {
    expect(atBooth(2).send({ type: "compare", a: "official-1-man", b: "rule:ghish" })[0]?.type).toBe("actionRefused");
    expect(atBooth(3).state.unlocked.tools).toContain("compare");
  });
});

describe("Referral to the qadi", () => {
  it("is available from Day 3, always counted as acceptable, and spends a large slice of daylight", () => {
    const campaign = atCase(3, "3-4");
    const before = campaign.state.time;

    const events = rule(campaign, "refer");

    expect(ofType(events, "wageEarned")).toHaveLength(1);
    expect(campaign.state.rulings.at(-1)).toMatchObject({ caseId: "3-4", verdict: "refer", correct: true });
    expect(campaign.state.time - before).toBe(TUNING.actionCost.stamp + TUNING.verdictCost.refer);
  });

  it("is refused before Day 3", () => {
    const campaign = atBooth(2);

    expect(campaign.send({ type: "stamp", verdict: "refer" })[0]?.type).toBe("actionRefused");
  });
});

describe("Day 3 loans", () => {
  it("the 40-repay-50 loan is caught by comparing its repayment with the rule, and Reject is correct", () => {
    const campaign = atCase(3, "3-1");

    const events = campaign.send({ type: "compare", a: "jafar-deed#repay", b: "rule:loan-benefit" });

    expect(ofType(events, "discrepancyRevealed")[0]?.id).toBe("jafar-excess");
    expect(ofType(rule(campaign, "reject"), "wageEarned")).toHaveLength(1);
  });

  it("Ostad Hamid's honest loan is correctly approved", () => {
    const campaign = atCase(3, "3-5");

    expect(ofType(rule(campaign, "approve"), "wageEarned")).toHaveLength(1);
  });
});

describe("Merchant scale and pan swap", () => {
  it("a merchant's scale arrives empty, with his goods and stone on the desk", () => {
    const campaign = atCase(3, "3-2");

    expect(campaign.state.scale).toEqual({ leftArm: 1.1, rightArm: 1 });
    expect(campaign.state.desk.every((i) => i.location === "desk")).toBe(true);
    expect(campaign.state.tilt).toBe(0);
  });

  it("loaded the way the merchant says, the rigged scale reads balanced; it tips after the swap, and Fine & confiscate is correct", () => {
    const campaign = atCase(3, "3-2");
    campaign.send({ type: "placeOnPan", item: "safar-wheat", pan: "left" });
    campaign.send({ type: "placeOnPan", item: "safar-stone", pan: "right" });
    expect(Math.abs(campaign.state.tilt)).toBeLessThan(0.5);

    const events = campaign.send({ type: "swapPans" });

    expect(ofType(events, "pansSwapped")).toHaveLength(1);
    expect(campaign.state.desk.find((i) => i.id === "safar-wheat")?.location).toBe("right");
    expect(campaign.state.tilt).toBeLessThan(-5);
    expect(ofType(rule(campaign, "fine"), "wageEarned")).toHaveLength(1);
  });

  it("an honest merchant scale stays balanced after the swap", () => {
    const campaign = atCase(3, "3-3");
    campaign.send({ type: "placeOnPan", item: "golin-barley", pan: "left" });
    campaign.send({ type: "placeOnPan", item: "golin-stone", pan: "right" });

    campaign.send({ type: "swapPans" });

    expect(Math.abs(campaign.state.tilt)).toBeLessThan(0.5);
  });

  it("the next visitor gets the official scale back", () => {
    const campaign = atCase(3, "3-3");

    rule(campaign, "approve");
    if (campaign.state.phase === "noon") campaign.send({ type: "advance" });

    expect(campaign.state.scale).toEqual({ leftArm: 1, rightArm: 1 });
  });

  it("pan swap is not available before Day 3", () => {
    const campaign = atBooth(2);

    expect(campaign.send({ type: "swapPans" })[0]?.type).toBe("actionRefused");
  });
});
