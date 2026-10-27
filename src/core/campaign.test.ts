import { describe, expect, it } from "vitest";
import { createCampaign } from "./campaign";
import { content, reachCase } from "../test/play";
import type { Action, CampaignEvent } from "./types";

/** Day 1, played correctly up to Abbas at the window. */
function startDay1() {
  const campaign = createCampaign(content);
  campaign.beginDay(1);
  campaign.send({ type: "advance" });
  reachCase(campaign, "1-2");
  const arrival = campaign.send({ type: "stamp", verdict: "approve" });
  return { campaign, arrival };
}

describe("Case 1-3, the hollow stone", () => {
  it("Abbas arrives at the booth window and states his claim", () => {
    const { campaign, arrival } = startDay1();

    expect(arrival).toContainEqual(expect.objectContaining({ type: "visitorArrived", caseId: "1-3" }));
    expect(arrival).toContainEqual({
      type: "dialogue",
      speaker: "عباس",
      line: "یک مَن تمام، به روح پدرم قسم.",
    });
    expect(campaign.state.currentCase?.id).toBe("1-3");
    expect(campaign.state.desk.map((item) => item.id)).toEqual(
      expect.arrayContaining(["abbas-rice", "abbas-stone", "official-1-man"]),
    );
  });

  it("tilts toward the official pan when Abbas's stone is weighed against the official one-man weight", () => {
    const { campaign } = startDay1();

    campaign.send({ type: "placeOnPan", item: "abbas-stone", pan: "left" });
    const events = campaign.send({ type: "placeOnPan", item: "official-1-man", pan: "right" });

    const tilt = events.find((e) => e.type === "scaleTilted");
    expect(tilt).toBeDefined();
    expect(campaign.state.tilt).toBeGreaterThan(0);
    // "Rises slightly": visible, but nowhere near the stop of an empty pan.
    const { campaign: fullTilt } = startDay1();
    fullTilt.send({ type: "placeOnPan", item: "official-1-man", pan: "right" });
    expect(campaign.state.tilt).toBeGreaterThan(1);
    expect(campaign.state.tilt).toBeLessThan(fullTilt.state.tilt / 2);
  });

  it("tips toward whichever pan holds more true mass as weights move", () => {
    const { campaign } = startDay1();

    campaign.send({ type: "placeOnPan", item: "official-half-man", pan: "left" });
    campaign.send({ type: "placeOnPan", item: "official-quarter-man", pan: "right" });
    campaign.send({ type: "placeOnPan", item: "official-quarter-man", pan: "left" });
    campaign.send({ type: "placeOnPan", item: "official-1-man", pan: "right" });
    // left: ½ + ¼ = ¾; right: 1 → right lower
    expect(campaign.state.tilt).toBeGreaterThan(0);

    campaign.send({ type: "removeFromPan", item: "official-1-man" });
    campaign.send({ type: "placeOnPan", item: "official-eighth-man", pan: "right" });
    campaign.send({ type: "removeFromPan", item: "official-quarter-man" });
    // left: ½; right: ⅛ → left lower
    expect(campaign.state.tilt).toBeLessThan(0);
  });

  it("shows the rice sack is short too, because it was measured with the hollow stone", () => {
    const { campaign } = startDay1();

    campaign.send({ type: "placeOnPan", item: "abbas-rice", pan: "left" });
    campaign.send({ type: "placeOnPan", item: "official-1-man", pan: "right" });

    expect(campaign.state.tilt).toBeGreaterThan(0);
  });

  it("knocks hollow when the stone is tapped, solid for the official weight", () => {
    const { campaign } = startDay1();

    expect(campaign.send({ type: "tap", item: "abbas-stone" })).toContainEqual({
      type: "knock",
      item: "abbas-stone",
      sound: "hollow",
    });
    expect(campaign.send({ type: "tap", item: "official-1-man" })).toContainEqual({
      type: "knock",
      item: "official-1-man",
      sound: "solid",
    });
  });

  it("Fine & confiscate is correct: it earns the wage from the tuning table", () => {
    const { campaign } = startDay1();

    const events = campaign.send({ type: "stamp", verdict: "fine" });

    expect(events).toContainEqual({ type: "verdictStamped", caseId: "1-3", verdict: "fine" });
    expect(events).toContainEqual({ type: "wageEarned", amount: 4 });
    expect(campaign.state.purse).toEqual({ clean: 22, tainted: 0 }); // 10 to start, three wages
    expect(campaign.state.hidden.bazaarTrust).toBe(0);
  });

  it("Approve earns nothing, costs Bazaar Trust and puts Abbas in the Day 2 Crier", () => {
    const { campaign } = startDay1();

    const events = campaign.send({ type: "stamp", verdict: "approve" });

    expect(events).toContainEqual({ type: "verdictStamped", caseId: "1-3", verdict: "approve" });
    expect(events.some((e) => e.type === "wageEarned")).toBe(false);
    expect(campaign.state.purse.clean).toBe(18);
    expect(campaign.state.hidden.bazaarTrust).toBe(-1);
    expect(campaign.state.crierSchedule).toContainEqual({
      day: 2,
      line: "کار و بار عباس بقال سکه است؛ مشتری‌هایش هم حسابی سرگرم گرسنه ماندن‌اند.",
    });
  });

  it("Reject earns nothing and leaves the bazaar unchanged", () => {
    const { campaign } = startDay1();

    const events = campaign.send({ type: "stamp", verdict: "reject" });

    expect(events).toContainEqual({ type: "verdictStamped", caseId: "1-3", verdict: "reject" });
    expect(campaign.state.purse.clean).toBe(18);
    expect(campaign.state.hidden.bazaarTrust).toBe(0);
    expect(campaign.state.crierSchedule).toEqual([]);
  });

  it("ends the case once stamped and the next visitor steps up", () => {
    const { campaign } = startDay1();

    const events = campaign.send({ type: "stamp", verdict: "fine" });

    expect(events).toContainEqual({ type: "caseEnded", caseId: "1-3" });
    expect(events.find((e): e is Extract<CampaignEvent, { type: "visitorArrived" }> => e.type === "visitorArrived")?.caseId).toBe("1-4");
    expect(campaign.state.desk.map((item) => item.id)).not.toContain("abbas-stone");
  });

  it("refuses a verdict that is not unlocked yet on Day 1", () => {
    const { campaign } = startDay1();

    const events = campaign.send({ type: "stamp", verdict: "refer" });

    expect(events[0]?.type).toBe("actionRefused");
    expect(campaign.state.currentCase?.id).toBe("1-3");
  });
});

describe("Determinism", () => {
  const log: Action[] = [
    { type: "placeOnPan", item: "abbas-stone", pan: "left" },
    { type: "placeOnPan", item: "official-1-man", pan: "right" },
    { type: "tap", item: "abbas-stone" },
    { type: "removeFromPan", item: "abbas-stone" },
    { type: "placeOnPan", item: "abbas-rice", pan: "left" },
    { type: "stamp", verdict: "approve" },
  ];

  function play(campaign: ReturnType<typeof createCampaign>) {
    return log.map((action) => campaign.send(action));
  }

  it("replaying the same action log from the same start gives identical state and events", () => {
    const { campaign: first } = startDay1();
    const firstEvents = play(first);

    const { campaign: second } = startDay1();
    const secondEvents = play(second);

    expect(second.state).toEqual(first.state);
    expect(secondEvents).toEqual(firstEvents);
  });

  it("a campaign resumed from a snapshot plays on exactly like the original", () => {
    const { campaign: original } = startDay1();
    original.send(log[0]!);
    const snapshot = JSON.parse(JSON.stringify(original.snapshot()));

    const resumed = createCampaign(content, snapshot);
    expect(resumed.state).toEqual(original.state);

    for (const action of log.slice(1)) {
      expect(resumed.send(action)).toEqual(original.send(action));
    }
    expect(resumed.state).toEqual(original.state);
  });
});
