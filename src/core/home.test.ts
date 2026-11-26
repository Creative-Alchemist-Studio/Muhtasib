import { describe, expect, it } from "vitest";
import { tonightsBills } from "./home";
import { presetSnapshot } from "./presets";
import { atBooth, newCampaign, openBooth, payWhatYouCan, playBooth } from "../test/play";
import type { Campaign } from "./campaign";
import type { CampaignEvent } from "./types";

const ofType = <T extends CampaignEvent["type"]>(events: CampaignEvent[], type: T) =>
  events.filter((e): e is Extract<CampaignEvent, { type: T }> => e.type === type);

/** Plays a booth day correctly and stops in the evening. */
function toEvening(campaign: Campaign) {
  playBooth(campaign);
  expect(campaign.state.phase).toBe("evening");
}

describe("Tonight's bills, known during the day", () => {
  it("the booth can show what home will need tonight: rent, bread, oil and school on Day 1", () => {
    const campaign = atBooth(1);

    expect(tonightsBills(campaign.state).map((b) => [b.id, b.cost])).toEqual([
      ["rent", 8],
      ["bread", 4],
      ["oil", 2],
      ["school", 2],
    ]);
  });

  it("include Bibi Khanom's medicine on the days she is ill, before the evening comes", () => {
    const campaign = atBooth(5);

    expect(tonightsBills(campaign.state).find((b) => b.id === "medicine")?.cost).toBe(6);
  });

  it("match the ledger the evening then presents", () => {
    const campaign = atBooth(5);
    const forecast = tonightsBills(campaign.state);

    playBooth(campaign);

    expect(campaign.state.evening?.expenses).toEqual(forecast);
  });
});

describe("The evening home ledger", () => {
  it("lists rent, bread, lamp oil and the school fee from the tuning table", () => {
    const campaign = atBooth(1);
    toEvening(campaign);

    expect(campaign.state.evening?.expenses.map((e) => [e.id, e.cost])).toEqual([
      ["rent", 8],
      ["bread", 4],
      ["oil", 2],
      ["school", 2],
    ]);
  });

  it("paying an expense takes it from the purse; unpaying gives it back", () => {
    const campaign = atBooth(1);
    toEvening(campaign);
    const purse = campaign.state.purse.clean;

    campaign.send({ type: "payExpense", expense: "rent", pay: true });
    expect(campaign.state.purse.clean).toBe(purse - 8);

    campaign.send({ type: "payExpense", expense: "rent", pay: false });
    expect(campaign.state.purse.clean).toBe(purse);
  });

  it("refuses an expense the purse cannot cover", () => {
    const campaign = newCampaign(presetSnapshot("struggling"));
    openBooth(campaign, 1);
    playBooth(campaign, () => "reject"); // honest visitors cited, cheats let off: a poor day
    payWhatYouCan(campaign);

    const unpaid = campaign.state.evening!.expenses.filter((e) => !e.paid);
    expect(unpaid.length).toBeGreaterThan(0);
    expect(campaign.state.purse.clean).toBeLessThan(unpaid[0]!.cost);
  });

  it("skipping bread makes the family hungry; paying it feeds them again", () => {
    const campaign = atBooth(1);
    toEvening(campaign);
    campaign.send({ type: "advance" });
    expect(campaign.state.family.golnar.hunger).toBe(1);

    campaign.send({ type: "advance" });
    toEvening(campaign);
    campaign.send({ type: "payExpense", expense: "bread", pay: true });
    campaign.send({ type: "advance" });
    expect(campaign.state.family.golnar.hunger).toBe(0);
  });

  it("unpaid rent is carried over to the next evening", () => {
    const campaign = atBooth(1);
    toEvening(campaign);
    campaign.send({ type: "advance" });
    campaign.send({ type: "advance" });
    toEvening(campaign);

    expect(campaign.state.evening?.expenses.find((e) => e.id === "rent")?.cost).toBe(16);
  });

  it("bread costs more when the Bread Price Index rises", () => {
    const snapshot = presetSnapshot("fresh");
    snapshot.state.hidden.breadPriceIndex = 3;
    const campaign = newCampaign(snapshot);
    openBooth(campaign, 1);
    toEvening(campaign);

    expect(campaign.state.evening?.expenses.find((e) => e.id === "bread")?.cost).toBe(7);
  });

  it("Bibi Khanom falls ill on Day 5, adding medicine, and skipping it makes her worse", () => {
    const campaign = newCampaign(presetSnapshot("comfortable"));
    openBooth(campaign, 4);
    toEvening(campaign);
    expect(campaign.state.evening?.expenses.map((e) => e.id)).not.toContain("medicine");
    payWhatYouCan(campaign);
    campaign.send({ type: "advance" });

    campaign.send({ type: "advance" });
    const events = playBooth(campaign);
    expect(ofType(events, "storyBeat")).toContainEqual({ type: "storyBeat", id: "bibiFallsIll" });
    expect(campaign.state.evening?.expenses.find((e) => e.id === "medicine")?.cost).toBe(6);
    const sickness = campaign.state.family.bibi.sickness;
    campaign.send({ type: "advance" });

    expect(campaign.state.family.bibi.sickness).toBe(sickness + 1);
  });

  it("skipping the school fee twice takes Golnar out of the maktab", () => {
    const campaign = atBooth(1);
    toEvening(campaign);
    const first = campaign.send({ type: "advance" });
    expect(ofType(first, "storyBeat")).toContainEqual({ type: "storyBeat", id: "golnarMissesSchool" });

    campaign.send({ type: "advance" });
    toEvening(campaign);
    const second = campaign.send({ type: "advance" });
    expect(ofType(second, "storyBeat")).toContainEqual({ type: "storyBeat", id: "golnarLeavesSchool" });
    expect(campaign.state.flags.golnarOutOfSchool).toBe(true);
  });
});

describe("Endings", () => {
  it("repeated unpaid needs lead to The Empty Table", () => {
    const campaign = newCampaign(presetSnapshot("struggling"));
    openBooth(campaign, 1);
    toEvening(campaign);
    campaign.send({ type: "advance" });
    campaign.send({ type: "advance" });
    toEvening(campaign);

    const events = campaign.send({ type: "advance" });

    expect(ofType(events, "endingReached")).toEqual([{ type: "endingReached", ending: "empty-table" }]);
    expect(campaign.state.phase).toBe("ended");
    expect(campaign.send({ type: "advance" })[0]?.type).toBe("actionRefused");
  });

  it("accumulated citations lead to Dismissed at the end of a day", () => {
    const campaign = atBooth(1);
    const careless = (id: string) => (["1-1", "1-2", "1-6"].includes(id) ? "reject" : "approve");
    playBooth(campaign, careless);
    expect(campaign.state.phase).toBe("evening");
    campaign.send({ type: "advance" });
    campaign.send({ type: "advance" });

    const events = playBooth(campaign, (id) => (["2-3", "2-4"].includes(id) ? "reject" : "approve"));

    expect(ofType(events, "endingReached")).toEqual([{ type: "endingReached", ending: "dismissed" }]);
    expect(campaign.state.ending).toBe("dismissed");
  });
});

describe("Saving and resuming", () => {
  it("a save/restore round trip gives identical state", () => {
    const campaign = atBooth(1);
    playBooth(campaign);
    campaign.send({ type: "payExpense", expense: "bread", pay: true });
    campaign.send({ type: "advance" });

    const restored = newCampaign(JSON.parse(JSON.stringify(campaign.snapshot())));

    expect(restored.state).toEqual(campaign.state);
    expect(restored.send({ type: "advance" })).toEqual(campaign.send({ type: "advance" }));
  });

  it("refuses a snapshot from an older version", () => {
    expect(() => newCampaign({ version: 1 } as never)).toThrow(/version/);
  });
});

describe("Debug day-select presets", () => {
  it("start any day 1–10 from a chosen preset state", () => {
    const campaign = newCampaign(presetSnapshot("struggling"));

    campaign.beginDay(2);

    expect(campaign.state.day).toBe(2);
    expect(campaign.state.phase).toBe("morning");
    expect(campaign.state.unlocked.tools).toContain("waterBowl");
    expect(campaign.state.family.golnar.hunger).toBeGreaterThan(0);
  });
});
