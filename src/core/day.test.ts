import { describe, expect, it } from "vitest";
import { atBooth, atCase, content, newCampaign, openBooth, playBooth, rule, skipNoon } from "../test/play";
import type { CampaignEvent } from "./types";

const ofType = <T extends CampaignEvent["type"]>(events: CampaignEvent[], type: T) =>
  events.filter((e): e is Extract<CampaignEvent, { type: T }> => e.type === type);

describe("A booth day", () => {
  it("serves Day 1's visitors one at a time, in the order of the day file", () => {
    const campaign = atBooth(1);
    const seen: string[] = [];
    for (let i = 0; i < 7; i++) {
      skipNoon(campaign);
      seen.push(campaign.state.currentCase!.id);
      rule(campaign, "approve");
    }
    expect(seen).toEqual(["1-1", "1-2", "1-3", "1-4", "1-5", "1-6", "1-7"]);
  });

  it("spends daylight on every action and reports the time", () => {
    const campaign = atBooth(1);
    expect(campaign.state.time).toBe(0);

    const events = campaign.send({ type: "tap", item: "rahim-stone" });

    expect(campaign.state.time).toBeGreaterThan(0);
    expect(ofType(events, "timeAdvanced")).toEqual([{ type: "timeAdvanced", time: campaign.state.time }]);
  });

  it("at sunset, the visitor at the window and everyone still waiting go home unpaid, and the day ends", () => {
    const campaign = atBooth(1);
    rule(campaign, "approve"); // 1-1, correct
    const purse = campaign.state.purse.clean;

    let events: CampaignEvent[] = [];
    while (campaign.state.phase === "booth") events = campaign.send({ type: "tap", item: "reza-stone" });

    expect(ofType(events, "sentHome")).toEqual([
      { type: "sentHome", caseIds: ["1-2", "1-3", "1-4", "1-5", "1-6", "1-7"] },
    ]);
    expect(ofType(events, "dayEnded")[0]).toMatchObject({ day: 1, wages: 4, citations: [] });
    expect(campaign.state.phase).toBe("evening");
    expect(campaign.state.purse.clean).toBe(purse);
  });

  it("pauses for the noon break once half the visitors are served, at no daylight cost", () => {
    const campaign = atBooth(1);
    for (let i = 0; i < 3; i++) rule(campaign, "approve");
    expect(campaign.state.phase).toBe("booth");

    const events = rule(campaign, "approve");

    expect(ofType(events, "noonBreak")).toHaveLength(1);
    expect(campaign.state.phase).toBe("noon");
    expect(campaign.state.currentCase).toBeNull();
    const time = campaign.state.time;

    const resumed = campaign.send({ type: "advance" });
    expect(campaign.state.time).toBe(time);
    expect(ofType(resumed, "visitorArrived")[0]?.caseId).toBe("1-5");
  });

  it("the supervisor's citations for wrong verdicts are listed at day's end", () => {
    const campaign = atBooth(1);

    const events = playBooth(campaign, (id) => (id === "1-1" ? "fine" : id === "1-4" ? "approve" : undefined));

    expect(ofType(events, "dayEnded")[0]?.citations).toEqual(["1-1", "1-4"]);
    expect(campaign.state.citations).toBe(2);
  });

  it("some wrong verdicts draw no citation and surface only through the Crier", () => {
    const campaign = atBooth(1);

    const events = playBooth(campaign, (id) => (id === "1-7" ? "approve" : undefined));

    expect(ofType(events, "dayEnded")[0]?.citations).toEqual([]);
    expect(campaign.state.crierSchedule).toContainEqual(expect.objectContaining({ day: 3 }));
  });

  it("the day's wrong verdicts are reported at sunset with the verdicts that were correct", () => {
    const campaign = atBooth(1);

    const events = playBooth(campaign, (id) => (id === "1-1" ? "fine" : id === "1-3" ? "reject" : undefined));

    expect(ofType(events, "dayEnded")[0]?.mistakes).toEqual([
      { caseId: "1-1", verdict: "fine", correct: ["approve"] },
      { caseId: "1-3", verdict: "reject", correct: ["fine"] },
    ]);
  });

  it("three citations in one day dock the day's wage", () => {
    const campaign = atBooth(1);
    const start = campaign.state.purse.clean;

    // Three honest visitors punished, four cheats caught: 4 correct verdicts.
    const events = playBooth(campaign, (id) => (["1-1", "1-2", "1-6"].includes(id) ? "reject" : undefined));

    expect(ofType(events, "dayEnded")[0]).toMatchObject({ wages: 16, citations: ["1-1", "1-2", "1-6"], docked: 16 });
    expect(campaign.state.purse.clean).toBe(start);
  });

  it("a full Day 1 played correctly earns seven wages", () => {
    const campaign = atBooth(1);

    const events = playBooth(campaign);

    expect(ofType(events, "wageEarned")).toHaveLength(7);
    expect(ofType(events, "dayEnded")[0]).toMatchObject({ wages: 28, citations: [], docked: 0 });
    expect(campaign.state.purse).toEqual({ clean: 38, tainted: 0 });
  });

  it("the Day 1 grocer teaches the scale in conversation as the player uses it", () => {
    const campaign = atBooth(1);

    const first = campaign.send({ type: "placeOnPan", item: "rahim-stone", pan: "left" });
    const second = campaign.send({ type: "placeOnPan", item: "official-1-man", pan: "right" });
    const third = campaign.send({ type: "placeOnPan", item: "rahim-wheat", pan: "left" });

    expect(ofType(first, "dialogue")[0]?.speaker).toBe("مش‌رحیم");
    expect(ofType(second, "dialogue")[0]?.line).toContain("شاهین");
    expect(ofType(third, "dialogue")).toEqual([]);
  });
});

describe("The day's phases", () => {
  it("run morning, booth, noon, booth, evening, then the next morning", () => {
    const campaign = newCampaign();
    const phases: string[] = [];
    const note = () => phases[phases.length - 1] !== campaign.state.phase && phases.push(campaign.state.phase);

    campaign.beginDay(1);
    note();
    campaign.send({ type: "advance" });
    note();
    for (let guard = 0; campaign.state.phase !== "evening" && guard < 20; guard++) {
      if (campaign.state.phase === "noon") campaign.send({ type: "advance" });
      else rule(campaign, "approve");
      note();
    }
    campaign.send({ type: "advance" });
    note();

    expect(phases).toEqual(["morning", "booth", "noon", "booth", "evening", "morning"]);
    expect(campaign.state.day).toBe(2);
  });

  it("refuses booth actions outside the booth", () => {
    const campaign = newCampaign();
    campaign.beginDay(1);

    expect(campaign.send({ type: "stamp", verdict: "approve" })[0]?.type).toBe("actionRefused");
  });
});

describe("The morning Crier and the rulebook", () => {
  it("Day 1's Crier reads the news and the decrees, which add rulebook pages; a page with no announcement is added quietly", () => {
    const campaign = newCampaign();

    const events = campaign.beginDay(1);

    expect(ofType(events, "crier").map((e) => e.kind)).toEqual(["news", "news", "decree", "decree"]);
    expect(ofType(events, "rulebookPage").map((e) => e.rule)).toEqual(["honest-measure", "verdict-approve", "verdict-fine", "verdict-reject"]);
    expect(campaign.state.unlocked.rules).toEqual(["honest-measure", "verdict-approve", "verdict-fine", "verdict-reject"]);
    expect(campaign.state.morning?.lines).toHaveLength(4);
  });

  it("the rulebook's Verdicts tab explains each stamp from the day it arrives", () => {
    const verdictPages = (day: number) => {
      const campaign = newCampaign();
      campaign.beginDay(day);
      return campaign.state.unlocked.rules.filter((id) => content.rules[id]?.topic === "verdicts");
    };

    const day1 = ["verdict-approve", "verdict-fine", "verdict-reject"];
    expect(verdictPages(1)).toEqual(day1);
    expect(verdictPages(3)).toEqual([...day1, "qadi-referral"]);
    expect(verdictPages(5)).toEqual([...day1, "qadi-referral", "verdict-advice"]);
    expect(verdictPages(9)).toEqual([...day1, "qadi-referral", "verdict-advice", "verdict-order-to-sell"]);
  });

  it("approving Case 1-3 puts the Abbas line in Day 2's Crier and costs Bazaar Trust", () => {
    const campaign = atCase(1, "1-3");

    rule(campaign, "approve");
    playBooth(campaign);
    campaign.send({ type: "advance" });

    expect(campaign.state.hidden.bazaarTrust).toBe(-1);
    expect(campaign.state.morning?.lines[0]).toEqual({
      kind: "consequence",
      line: "کار و بار عباس بقال سکه است؛ مشتری‌هایش هم حسابی سرگرم گرسنه ماندن‌اند.",
    });
  });

  it("rejecting Case 1-3 schedules nothing for Day 2", () => {
    const campaign = atCase(1, "1-3");

    rule(campaign, "reject");
    playBooth(campaign);
    campaign.send({ type: "advance" });

    expect(campaign.state.hidden.bazaarTrust).toBe(0);
    expect(campaign.state.morning?.lines.filter((l) => l.kind === "consequence")).toEqual([]);
  });

  it("keeps earlier pages: the rulebook on Day 2 still has Day 1's rules", () => {
    const campaign = newCampaign();
    openBooth(campaign, 1);
    playBooth(campaign);
    campaign.send({ type: "advance" });

    expect(campaign.state.unlocked.rules).toEqual(expect.arrayContaining(["honest-measure", "verdict-fine", "ghish"]));
  });
});
