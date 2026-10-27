import { describe, expect, it } from "vitest";
import { TUNING } from "./tuning";
import { atBooth, atCase, newCampaign, openBooth, reachCase, rule } from "../test/play";
import type { CampaignEvent } from "./types";

const ofType = <T extends CampaignEvent["type"]>(events: CampaignEvent[], type: T) =>
  events.filter((e): e is Extract<CampaignEvent, { type: T }> => e.type === type);

describe("Day 4: the magnifier and the seal registry", () => {
  it("the magnifier shows close-up detail of an item that carries it", () => {
    const campaign = atCase(4, "4-4");

    const events = campaign.send({ type: "magnify", item: "abbas-new-stone" });

    expect(ofType(events, "magnified")).toEqual([
      { type: "magnified", item: "abbas-new-stone", texture: "weight-stone_hollow-detail", note: expect.stringContaining("درز") },
    ]);
  });

  it("an item with nothing to see shows no detail; a sealed document shows its seal", () => {
    const campaign = atCase(4, "4-3");

    expect(ofType(campaign.send({ type: "magnify", item: "official-1-man" }), "magnified")[0]).toMatchObject({ note: null });
    expect(ofType(campaign.send({ type: "magnify", item: "reza-deed" }), "magnified")[0]).toMatchObject({
      texture: "seal-guild-spice",
    });
  });

  it("the forged seal is caught by comparing it with the registry; Fine & confiscate is correct", () => {
    const campaign = atCase(4, "4-1");

    const events = campaign.send({ type: "compare", a: "taqi-certificate", b: "registry:guild-cloth" });

    expect(ofType(events, "discrepancyRevealed")[0]?.id).toBe("taqi-forged-seal");
    expect(ofType(rule(campaign, "fine"), "wageEarned")).toHaveLength(1);
  });

  it("a genuine seal matches its registry entry", () => {
    const campaign = atCase(4, "4-3");

    expect(campaign.send({ type: "compare", a: "reza-deed", b: "registry:guild-spice" })).toContainEqual({
      type: "sealMatched",
      item: "reza-deed",
      guild: "guild-spice",
    });
    expect(ofType(rule(campaign, "approve"), "wageEarned")).toHaveLength(1);
  });

  it("the magnifier and registry are not on the desk before Day 4", () => {
    const campaign = atBooth(3);

    expect(campaign.send({ type: "magnify", item: "official-1-man" })[0]?.type).toBe("actionRefused");
    expect(campaign.send({ type: "compare", a: "official-1-man", b: "registry:guild-spice" })[0]?.type).toBe("actionRefused");
  });
});

describe("Twist pair: Case 3-4 vs Case 4-2", () => {
  it("the same numbers, but with nothing stipulated the gift is lawful: comparing finds no conflict", () => {
    const campaign = atCase(4, "4-2");

    const events = campaign.send({ type: "compare", a: "fatemeh-deed#repay", b: "rule:loan-benefit" });

    expect(ofType(events, "noConflict")).toHaveLength(1);
  });

  it("approving Case 4-2 is correct", () => {
    const campaign = atCase(4, "4-2");

    expect(ofType(rule(campaign, "approve"), "wageEarned")).toHaveLength(1);
  });

  it("rejecting Case 4-2 issues a citation and Ostad Hamid's line", () => {
    const campaign = atCase(4, "4-2");

    const events = rule(campaign, "reject");

    expect(campaign.state.citationsToday).toEqual(["4-2"]);
    expect(ofType(events, "dialogue")[0]).toMatchObject({ speaker: "اوستا حمید", line: expect.stringContaining("سپاسگزاری") });
  });

  it("the same gift written into the deed as a condition is riba (Case 4-5)", () => {
    const campaign = atCase(4, "4-5");

    const events = campaign.send({ type: "compare", a: "malouk-deed#gift", b: "rule:loan-benefit" });

    expect(ofType(events, "discrepancyRevealed")).toHaveLength(1);
    expect(ofType(rule(campaign, "reject"), "wageEarned")).toHaveLength(1);
  });
});

describe("Day 5: exchange riba and Reject with advice", () => {
  it("Case 5-3: both Reject and Reject with advice are correct, and only the latter raises Mercy", () => {
    const plain = atCase(5, "5-3");
    const mercy = plain.state.hidden.mercy;
    expect(ofType(rule(plain, "reject"), "wageEarned")).toHaveLength(1);
    expect(plain.state.hidden.mercy).toBe(mercy);

    const advised = atCase(5, "5-3");
    const events = rule(advised, "advice");
    expect(ofType(events, "wageEarned")).toHaveLength(1);
    expect(advised.state.hidden.mercy).toBe(mercy + 1);
    expect(advised.state.hidden.bazaarTrust).toBe(plain.state.hidden.bazaarTrust + 1);
    expect(ofType(events, "advice")[0]?.line).toContain("جو بخر");
  });

  it("Reject with advice costs extra daylight", () => {
    const plain = atCase(5, "5-3");
    const advised = atCase(5, "5-3");
    const start = plain.state.time;

    rule(plain, "reject");
    rule(advised, "advice");

    expect(advised.state.time - start).toBe(TUNING.actionCost.stamp + TUNING.verdictCost.advice);
    expect(plain.state.time - start).toBe(TUNING.actionCost.stamp);
  });

  it("wheat for barley is caught by the rule that counts them as one kind", () => {
    const campaign = atCase(5, "5-3");

    const events = campaign.send({ type: "compare", a: "bagher-deed#terms", b: "rule:exchange-same-kind" });

    expect(ofType(events, "discrepancyRevealed")[0]?.id).toBe("wheat-for-barley");
  });

  it("the egg exchange, sold by count, is correctly approved", () => {
    const campaign = atCase(5, "5-4");

    expect(ofType(rule(campaign, "approve"), "wageEarned")).toHaveLength(1);
  });

  it("Mash Ghanbar, caught on Day 2, brings safflower that bleeds at once in the bowl", () => {
    const campaign = newCampaign();
    openBooth(campaign, 2);
    reachCase(campaign, "2-1");
    rule(campaign, "fine");
    openBooth(campaign, 5);
    reachCase(campaign, "5-1");

    expect(campaign.send({ type: "testInBowl", item: "ghanbar-safflower" })).toContainEqual(
      expect.objectContaining({ type: "bleed", profile: "fast" }),
    );
  });

  it("Reject with advice is not on the desk before Day 5", () => {
    const campaign = atBooth(4);

    expect(campaign.send({ type: "stamp", verdict: "advice" })[0]?.type).toBe("actionRefused");
  });
});
