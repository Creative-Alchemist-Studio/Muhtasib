import { describe, expect, it } from "vitest";
import { presetSnapshot } from "./presets";
import { TUNING } from "./tuning";
import { atBooth, atCase, content, newCampaign, openBooth, payWhatYouCan, playBooth, reachCase, rule } from "../test/play";
import type { CampaignEvent } from "./types";

const ofType = <T extends CampaignEvent["type"]>(events: CampaignEvent[], type: T) =>
  events.filter((e): e is Extract<CampaignEvent, { type: T }> => e.type === type);

describe("Day 6: gambling vs permitted contests", () => {
  it("the rider's prize is correctly approved and the spectators' side-bet correctly rejected", () => {
    expect(ofType(rule(atCase(6, "6-3"), "approve"), "wageEarned")).toHaveLength(1);

    const sideBet = atCase(6, "6-4");
    expect(ofType(sideBet.send({ type: "compare", a: "sidebet-slip#terms", b: "rule:prize-contests" }), "discrepancyRevealed")).toHaveLength(1);
    expect(ofType(rule(sideBet, "reject"), "wageEarned")).toHaveLength(1);
  });

  it("lottery tickets and pigeon bets are rejected", () => {
    expect(ofType(rule(atCase(6, "6-1"), "reject"), "wageEarned")).toHaveLength(1);
    expect(ofType(rule(atCase(6, "6-2"), "reject"), "wageEarned")).toHaveLength(1);
  });
});

describe("Visitors come back changed", () => {
  it("Robab brings pure milk on Day 6 if her watered milk was caught on Day 2, and watered milk again if not", () => {
    const caught = newCampaign();
    openBooth(caught, 2);
    reachCase(caught, "2-2");
    rule(caught, "fine");
    expect(caught.state.flags.robabCaught).toBe(true);
    caught.beginDay(6);
    caught.send({ type: "advance" });
    expect(caught.state.queue).toContain("6-5");
    expect(caught.state.queue).not.toContain("6-6");

    const missed = newCampaign();
    openBooth(missed, 2);
    reachCase(missed, "2-2");
    rule(missed, "approve");
    missed.beginDay(6);
    missed.send({ type: "advance" });
    expect(missed.state.queue).toContain("6-6");
    expect(missed.state.queue).not.toContain("6-5");
  });
});

describe("Day 7: the debtors' ledger and Kazem", () => {
  it("lists names from today's and earlier contracts", () => {
    const campaign = newCampaign();
    openBooth(campaign, 3);
    reachCase(campaign, "3-4");
    campaign.beginDay(7);
    campaign.send({ type: "advance" });
    reachCase(campaign, "7-2");

    const samad = campaign.state.ledgerNames.find((n) => n.id === "samad");
    expect(samad?.cases).toEqual(["3-4", "7-2"]);
    expect(campaign.state.ledgerNames.map((n) => n.id)).toEqual(expect.arrayContaining(["kazem", "samad-servant"]));
  });

  it("Case 7-2 with the clause: linking Kazem to Haj Samad's servant reveals the circle, and Reject is correct", () => {
    const campaign = atCase(7, "7-2");

    const link = campaign.send({ type: "compare", a: "ledger:kazem", b: "ledger:samad-servant" });
    const clause = campaign.send({ type: "compare", a: "samad-deed-a#margin", b: "rule:buyback" });

    expect(ofType(link, "discrepancyRevealed")[0]?.id).toBe("ledger-link");
    expect(ofType(clause, "discrepancyRevealed")[0]?.id).toBe("buyback-clause");
    expect(ofType(rule(campaign, "reject"), "wageEarned")).toHaveLength(1);
  });

  it("the variant without the clause (Day 10) is disputed: Refer to qadi is correct, Reject is not", () => {
    const referred = atCase(10, "10-3");
    expect(ofType(rule(referred, "refer"), "wageEarned")).toHaveLength(1);

    const rejected = atCase(10, "10-3");
    expect(ofType(rule(rejected, "reject"), "wageEarned")).toHaveLength(0);
  });

  it("the ledger is not on the desk before Day 7", () => {
    const campaign = atCase(3, "3-4");

    expect(campaign.send({ type: "compare", a: "ledger:samad", b: "ledger:naser" })[0]?.type).toBe("actionRefused");
  });

  it("that evening Kazem asks for a qard al-hasan; lending reduces the purse and records the loan and the ally", () => {
    const campaign = newCampaign(presetSnapshot("comfortable"));
    openBooth(campaign, 7);
    playBooth(campaign);
    expect(campaign.state.evening?.request?.id).toBe("kazem");
    const purse = campaign.state.purse.clean;
    const fund = campaign.state.hidden.communityFund;

    const events = campaign.send({ type: "lend" });

    expect(ofType(events, "loanGranted")).toEqual([{ type: "loanGranted", to: "kazem", amount: 10 }]);
    expect(campaign.state.purse.clean).toBe(purse - 10);
    expect(campaign.state.loans).toEqual([{ to: "kazem", amount: 10, day: 7 }]);
    expect(campaign.state.allies).toContain("kazem");
    expect(campaign.state.hidden.communityFund).toBe(fund + TUNING.loans.communityFund);
    expect(campaign.send({ type: "lend" })[0]?.type).toBe("actionRefused");
  });

  it("refusing Kazem keeps the purse", () => {
    const campaign = newCampaign(presetSnapshot("comfortable"));
    openBooth(campaign, 7);
    playBooth(campaign);
    const purse = campaign.state.purse.clean;

    expect(ofType(campaign.send({ type: "refuseLoan" }), "loanRefused")).toHaveLength(1);
    expect(campaign.state.purse.clean).toBe(purse);
    expect(campaign.state.loans).toEqual([]);
  });

  it("no one asks for a loan on other evenings", () => {
    const campaign = atBooth(6);
    playBooth(campaign);

    expect(campaign.send({ type: "lend" })[0]?.type).toBe("actionRefused");
  });
});

describe("Day 8: bribes and tainted coins", () => {
  it("the first pouch comes from an honest visitor, and pocketing it adds tainted coins and lowers Integrity", () => {
    const campaign = atCase(8, "8-1");
    expect(campaign.state.pouch).toEqual({ amount: 5, giver: "خانم ملوک" });
    const { clean } = campaign.state.purse;
    const integrity = campaign.state.hidden.integrity;

    const events = campaign.send({ type: "pocketBribe" });

    expect(ofType(events, "bribePocketed")).toEqual([{ type: "bribePocketed", amount: 5 }]);
    expect(campaign.state.purse).toEqual({ clean, tainted: 5 });
    expect(campaign.state.hidden.integrity).toBe(integrity - TUNING.bribes.integrityPerPocket);
    expect(campaign.state.pouch).toBeNull();
  });

  it("returning the pouch leaves the purse unchanged", () => {
    const campaign = atCase(8, "8-1");
    const purse = { ...campaign.state.purse };

    campaign.send({ type: "returnBribe" });

    expect(campaign.state.purse).toEqual(purse);
    expect(campaign.state.pouch).toBeNull();
  });

  it("pocketing a bribe and then ruling against the giver drops Standing", () => {
    const campaign = atCase(8, "8-2");
    const standing = campaign.state.hidden.standing;

    campaign.send({ type: "pocketBribe" });
    rule(campaign, "fine");

    expect(campaign.state.hidden.standing).toBe(standing - TUNING.bribes.standingOnDoubleCross);
  });

  it("referring the giver's case to the qadi is not a double-cross", () => {
    const campaign = atCase(8, "8-2");
    const standing = campaign.state.hidden.standing;

    campaign.send({ type: "pocketBribe" });
    rule(campaign, "refer");

    expect(campaign.state.hidden.standing).toBe(standing);
  });

  it("returning a bribe and ruling against the giver costs no Standing", () => {
    const campaign = atCase(8, "8-2");
    const standing = campaign.state.hidden.standing;

    campaign.send({ type: "returnBribe" });
    rule(campaign, "fine");

    expect(campaign.state.hidden.standing).toBe(standing);
  });

  it("a pouch left on the desk goes back with the visitor", () => {
    const campaign = atCase(8, "8-1");
    const purse = { ...campaign.state.purse };

    const events = rule(campaign, "approve");

    expect(ofType(events, "bribeReturned")).toHaveLength(1);
    expect(campaign.state.purse.tainted).toBe(purse.tainted);
  });

  it("tainted coins pay expenses like clean ones, at a cost to Integrity", () => {
    const snapshot = presetSnapshot("corrupt");
    snapshot.state.purse.clean = 0;
    const campaign = newCampaign(snapshot);
    openBooth(campaign, 1);
    playBooth(campaign, () => "reject");
    const integrity = campaign.state.hidden.integrity;

    campaign.send({ type: "payExpense", expense: "rent", pay: true });

    expect(campaign.state.purse.tainted).toBe(30 - 8);
    expect(campaign.state.hidden.integrity).toBe(integrity - TUNING.bribes.integrityPerTaintedPayment);
  });

  it("a pocketed bribe can be returned until its deadline, restoring Integrity", () => {
    const campaign = atCase(8, "8-1");
    const integrity = campaign.state.hidden.integrity;
    campaign.send({ type: "pocketBribe" });
    playBooth(campaign);

    const events = campaign.send({ type: "returnPocketed", caseId: "8-1" });

    expect(ofType(events, "bribeReturned")).toEqual([{ type: "bribeReturned", amount: 5, caseId: "8-1" }]);
    expect(campaign.state.purse.tainted).toBe(0);
    expect(campaign.state.hidden.integrity).toBe(integrity);
    expect(campaign.state.bribes[0]?.returned).toBe(true);
  });

  it("after the deadline the bribe can no longer be returned", () => {
    const pocketed = atCase(8, "8-1");
    pocketed.send({ type: "pocketBribe" });
    const snapshot = pocketed.snapshot();
    snapshot.state.bribes[0]!.returnBy = 8;
    const campaign = newCampaign(snapshot);
    openBooth(campaign, 9);
    playBooth(campaign);

    expect(campaign.send({ type: "returnPocketed", caseId: "8-1" })[0]?.type).toBe("actionRefused");
  });

  it("bribes cannot be handled before Day 8", () => {
    const campaign = atBooth(7);

    expect(campaign.send({ type: "pocketBribe" })[0]?.type).toBe("actionRefused");
  });
});

describe("Day 9: hoarding and warehouses", () => {
  it("the warrant opens the silk warehouse, where no action (Approve) is correct", () => {
    const campaign = atCase(9, "9-2a");
    expect(campaign.send({ type: "stamp", verdict: "approve" })[0]?.type).toBe("actionRefused");

    const opened = campaign.send({ type: "inspectWarehouse" });

    expect(ofType(opened, "warehouseOpened")).toEqual([{ type: "warehouseOpened", caseId: "9-2a" }]);
    expect(ofType(campaign.send({ type: "stamp", verdict: "approve" }), "wageEarned")).toHaveLength(1);
  });

  it("the grain warehouse needs Order to sell", () => {
    const campaign = atCase(9, "9-2b");
    campaign.send({ type: "inspectWarehouse" });

    expect(ofType(campaign.send({ type: "stamp", verdict: "order-to-sell" }), "wageEarned")).toHaveLength(1);
  });

  it("ignoring the grain raises the Bread Price Index by 2 for three days, the bread bill rises, and the bakery fight is announced", () => {
    const campaign = newCampaign(presetSnapshot("comfortable"));
    openBooth(campaign, 9);
    const index = campaign.state.hidden.breadPriceIndex;
    reachCase(campaign, "9-2b");
    rule(campaign, "approve");
    expect(campaign.state.crierSchedule).toContainEqual({ day: 10, line: expect.stringContaining("نانوایی") });
    playBooth(campaign);
    const breadDay9 = campaign.state.evening!.expenses.find((e) => e.id === "bread")!.cost;
    payWhatYouCan(campaign);

    campaign.send({ type: "advance" });
    expect(campaign.state.hidden.breadPriceIndex).toBe(index + 2);
    campaign.send({ type: "advance" });
    playBooth(campaign);
    expect(campaign.state.evening!.expenses.find((e) => e.id === "bread")!.cost).toBe(breadDay9 + 2);
    expect(campaign.state.scheduledEffects).toContainEqual({ day: 13, hidden: { breadPriceIndex: -2 } });
  });

  it("rejecting the grain complaint ignores the hoarder just as Approve does", () => {
    const campaign = atCase(9, "9-2b");
    campaign.send({ type: "inspectWarehouse" });

    rule(campaign, "reject");

    expect(campaign.state.citationsToday).toEqual(["9-2b"]);
    expect(campaign.state.scheduledEffects).toContainEqual({ day: 10, hidden: { breadPriceIndex: 2 } });
  });

  it("the warrant and Order to sell are not available before Day 9", () => {
    const campaign = atBooth(8);

    expect(campaign.send({ type: "inspectWarehouse" })[0]?.type).toBe("actionRefused");
    expect(campaign.send({ type: "stamp", verdict: "order-to-sell" })[0]?.type).toBe("actionRefused");
  });
});

describe("Time pressure", () => {
  it("with time pressure off, a full day's actions spend no daylight and no visitor is sent home at sunset", () => {
    const campaign = atBooth(1);
    campaign.send({ type: "setTimePressure", on: false });

    const events: CampaignEvent[] = [];
    for (let i = 0; i < 200; i++) events.push(...campaign.send({ type: "tap", item: "rahim-stone" }));
    events.push(...playBooth(campaign));

    expect(campaign.state.time).toBe(0);
    expect(ofType(events, "sentHome")).toEqual([]);
    expect(ofType(events, "caseEnded")).toHaveLength(7);
    expect(campaign.state.phase).toBe("evening");
  });

  it("can be turned back on at any moment, and the setting persists in saves", () => {
    const campaign = newCampaign();
    campaign.beginDay(1);
    expect(ofType(campaign.send({ type: "setTimePressure", on: false }), "timePressureChanged")).toHaveLength(1);

    const resumed = newCampaign(JSON.parse(JSON.stringify(campaign.snapshot())));
    expect(resumed.state.timePressure).toBe(false);
    resumed.send({ type: "setTimePressure", on: true });
    resumed.send({ type: "advance" });
    resumed.send({ type: "tap", item: "rahim-stone" });
    expect(resumed.state.time).toBeGreaterThan(0);
  });
});

describe("Day 10: the notebook and the end of Act I", () => {
  it("the hidden compartment holds Mirza Hasan's notebook; reading it sets the Act II flag", () => {
    const campaign = atBooth(10);

    expect(ofType(campaign.send({ type: "openCompartment" }), "notebookFound")).toHaveLength(1);
    const read = campaign.send({ type: "readNotebook" });

    expect(ofType(read, "notebookRead")[0]?.pages).toHaveLength(content.days[10]!.notebook!.pages.length);
    expect(campaign.state.notebook).toBe("read");
    expect(campaign.state.flags.act2Hook).toBe(true);
  });

  it("the compartment stays shut before Day 10", () => {
    expect(atBooth(9).send({ type: "openCompartment" })[0]?.type).toBe("actionRefused");
  });

  it("a scripted all-correct playthrough of Days 1–10 reaches the End of Act I with no citations", () => {
    const campaign = newCampaign();
    campaign.beginDay(1);
    campaign.send({ type: "advance" });
    const events: CampaignEvent[] = [];

    for (let day = 1; day <= 10; day++) {
      expect(campaign.state.day).toBe(day);
      events.push(...playBooth(campaign));
      payWhatYouCan(campaign);
      events.push(...campaign.send({ type: "advance" }));
      if (day < 10) events.push(...campaign.send({ type: "advance" }));
    }

    expect(ofType(events, "endingReached")).toEqual([{ type: "endingReached", ending: "act1-end" }]);
    expect(campaign.state.citations).toBe(0);
    expect(ofType(events, "sentHome")).toEqual([]);
    expect(campaign.state.rulings.every((r) => r.correct)).toBe(true);
  });
});

describe("Day 10 reviews every Act I rule", () => {
  it("its cases carry fiqh tags R1–R9 and R14", () => {
    const tags = Object.values(content.cases)
      .filter((c) => c.day === 10)
      .flatMap((c) => (Array.isArray(c.fiqh.tag) ? c.fiqh.tag : [c.fiqh.tag]));
    for (const tag of ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R14"]) expect(tags).toContain(tag);
  });
});

describe("Every Act I day has roughly a third honest visitors", () => {
  it("between a fifth and three fifths of each day's cases are honest", () => {
    for (let day = 1; day <= 10; day++) {
      const cases = Object.values(content.cases).filter((c) => c.day === day);
      const honest = cases.filter((c) => c.correctVerdicts.includes("approve") && !c.warehouse).length;
      expect(honest / cases.length, `day ${day}`).toBeGreaterThanOrEqual(0.2);
      expect(honest / cases.length, `day ${day}`).toBeLessThanOrEqual(0.6);
    }
  });
});
