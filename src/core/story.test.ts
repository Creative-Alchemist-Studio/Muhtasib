import { describe, expect, it } from "vitest";
import { content, newCampaign, openBooth, reachCase, rule } from "../test/play";
import type { Campaign } from "./campaign";
import type { Verdict } from "./types";

/** Rules one case a certain way, then begins a later day and returns the campaign at its morning. */
function after(day: number, caseId: string, verdict: Verdict, laterDay: number): Campaign {
  const campaign = newCampaign();
  openBooth(campaign, day);
  reachCase(campaign, caseId);
  rule(campaign, verdict);
  campaign.beginDay(laterDay);
  return campaign;
}

const crierLines = (campaign: Campaign) => campaign.state.morning!.lines.map((l) => l.line);

describe("The bazaar remembers", () => {
  it("Mash Ghanbar tries a more absurd trick on Day 5 if he was caught, and the same dyed saffron if not", () => {
    const caught = after(2, "2-1", "fine", 5);
    expect(caught.state.queue).toContain("5-1");
    expect(caught.state.queue).not.toContain("5-1b");

    const missed = after(2, "2-1", "approve", 5);
    expect(missed.state.queue).toContain("5-1b");
    expect(missed.state.queue).not.toContain("5-1");
  });

  it("if Haj Samad's buyback was sealed on Day 7, Kazem comes back on Day 10 deeper in his debt", () => {
    const sealed = after(7, "7-2", "approve", 10);
    expect(sealed.state.queue).toContain("10-4b");
    expect(sealed.state.queue).not.toContain("10-4");

    const refused = after(7, "7-2", "reject", 10);
    expect(refused.state.queue).toContain("10-4");
    expect(refused.state.queue).not.toContain("10-4b");
  });

  it("the Day 8 Crier repeats what Ostad Hamid says of the new muhtasib", () => {
    const trusted = crierLines(after(4, "4-2", "approve", 8));
    const cited = crierLines(after(4, "4-2", "reject", 8));

    expect(trusted.some((l) => l.includes("اوستا حمید"))).toBe(true);
    expect(cited.some((l) => l.includes("اوستا حمید"))).toBe(true);
    expect(trusted).not.toEqual(cited);
  });

  it("the Day 9 Crier notices Haj Samad's visits to the palace once he has been rebuffed", () => {
    const rebuffed = crierLines(after(3, "3-4", "reject", 9));
    const obliged = crierLines(after(3, "3-4", "approve", 9));

    expect(rebuffed.some((l) => l.includes("حاج صمد"))).toBe(true);
    expect(rebuffed).not.toEqual(obliged);
  });

  it("every story flag a case sets is read by some day, and every flag a day reads is set by some case", () => {
    const set = new Set(
      Object.values(content.cases).flatMap((c) => Object.values(c.consequences).flatMap((q) => Object.keys(q?.flags ?? {}))),
    );
    const read = new Set(
      Object.values(content.days).flatMap((d) =>
        [...d.visitors, ...(d.crier ?? [])].flatMap((slot) => (typeof slot === "string" ? [] : [slot.ifFlag, slot.unlessFlag])),
      ),
    );
    read.delete(undefined);

    expect([...set].sort()).toEqual([...read].sort());
  });
});
