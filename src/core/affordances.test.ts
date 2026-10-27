import { describe, expect, it } from "vitest";
import { canInspectWarehouse, notebookHere, openQuestions, returnableBribes, stampableVerdicts } from "./affordances";
import { atBooth, atCase, content, newCampaign, openBooth, rule } from "../test/play";

describe("What the player can do right now", () => {
  it("a discrepancy is open to questioning once revealed, and closes once asked", () => {
    const campaign = atCase(3, "3-4");
    expect(openQuestions(content, campaign.state)).toEqual([]);

    campaign.send({ type: "compare", a: "naser-deed#margin", b: "rule:loan-benefit" });
    expect(openQuestions(content, campaign.state).map((d) => d.id)).toEqual(["samad-lease"]);

    campaign.send({ type: "question", discrepancy: "samad-lease" });
    expect(openQuestions(content, campaign.state)).toEqual([]);
  });

  it("a pocketed bribe is returnable until it is returned or its deadline passes", () => {
    const campaign = atCase(8, "8-1");
    campaign.send({ type: "pocketBribe" });
    expect(returnableBribes(campaign.state).map((b) => b.caseId)).toEqual(["8-1"]);

    const late = campaign.snapshot();
    late.state.bribes[0]!.returnBy = 8;
    const afterDeadline = newCampaign(late);
    openBooth(afterDeadline, 9);
    expect(returnableBribes(afterDeadline.state)).toEqual([]);

    campaign.send({ type: "returnPocketed", caseId: "8-1" });
    expect(returnableBribes(campaign.state)).toEqual([]);
  });

  it("the warrant can be executed only on a warehouse case, once", () => {
    const warehouse = atCase(9, "9-2b");
    expect(canInspectWarehouse(content, warehouse.state)).toBe(true);
    warehouse.send({ type: "inspectWarehouse" });
    expect(canInspectWarehouse(content, warehouse.state)).toBe(false);

    expect(canInspectWarehouse(content, atCase(9, "9-1").state)).toBe(false);
  });

  it("the notebook is in the drawer only on Day 10", () => {
    expect(notebookHere(content, atBooth(10).state)).toBe(true);
    expect(notebookHere(content, atBooth(9).state)).toBe(false);
  });

  it("Reject with advice is not offered at a warehouse, and the core refuses it there", () => {
    const campaign = atCase(9, "9-2b");
    campaign.send({ type: "inspectWarehouse" });

    expect(stampableVerdicts(content, campaign.state)).not.toContain("advice");
    expect(stampableVerdicts(content, campaign.state)).toContain("order-to-sell");
    expect(rule(campaign, "advice")[0]?.type).toBe("actionRefused");
  });

  it("every unlocked verdict is stampable at the booth", () => {
    const booth = atCase(9, "9-1");

    expect(stampableVerdicts(content, booth.state)).toEqual(booth.state.unlocked.verdicts);
  });
});
