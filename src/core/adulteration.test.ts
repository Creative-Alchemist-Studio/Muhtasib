import { describe, expect, it } from "vitest";
import { atBooth, atCase, rule } from "../test/play";

describe("Day 2: the water bowl and the drop slate", () => {
  it("Case 2-1: Mash Ghanbar's dyed saffron bleeds at once, and Fine & confiscate is correct", () => {
    const campaign = atCase(2, "2-1");

    expect(campaign.send({ type: "testInBowl", item: "ghanbar-saffron" })).toContainEqual({
      type: "bleed",
      item: "ghanbar-saffron",
      profile: "fast",
    });
    expect(rule(campaign, "fine")).toContainEqual({ type: "wageEarned", amount: 4 });
  });

  it("the foreign saffron looks wrong but bleeds slowly, and Approve is correct", () => {
    const campaign = atCase(2, "2-4");

    expect(campaign.send({ type: "testInBowl", item: "avanes-saffron" })).toContainEqual({
      type: "bleed",
      item: "avanes-saffron",
      profile: "slow",
    });
    expect(rule(campaign, "approve")).toContainEqual({ type: "wageEarned", amount: 4 });
  });

  it("watered milk runs on the slate; pure ghee holds its shape", () => {
    const milk = atCase(2, "2-2");
    expect(milk.send({ type: "testOnSlate", item: "robab-milk" })).toContainEqual({
      type: "drop",
      item: "robab-milk",
      profile: "running",
    });

    const ghee = atCase(2, "2-3");
    expect(ghee.send({ type: "testOnSlate", item: "golbanoo-ghee" })).toContainEqual({
      type: "drop",
      item: "golbanoo-ghee",
      profile: "holding",
    });
  });

  it("goods without a test profile show no reaction", () => {
    const campaign = atCase(2, "2-6");

    expect(campaign.send({ type: "testInBowl", item: "karim-stone" })).toContainEqual({
      type: "bleed",
      item: "karim-stone",
      profile: "none",
    });
  });

  it("the bowl and slate are not on the desk on Day 1", () => {
    const campaign = atBooth(1);

    expect(campaign.send({ type: "testInBowl", item: "rahim-wheat" })[0]?.type).toBe("actionRefused");
    expect(campaign.send({ type: "testOnSlate", item: "rahim-wheat" })[0]?.type).toBe("actionRefused");
    expect(campaign.state.unlocked.tools).not.toContain("waterBowl");
  });
});
