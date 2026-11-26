import Phaser from "phaser";
import { canInspectWarehouse, hasTool, notebookHere, openQuestions } from "../core/affordances";
import { tonightsBills } from "../core/home";
import { TUNING } from "../core/tuning";
import type { Action, CampaignEvent, DeskItem, Pan, Tool, Verdict } from "../core/types";
import { STRINGS } from "../strings/fa";
import { lightBeam, playBleed, playDrop } from "../view/effects";
import { openDocument, openLedger, openLens, openNotebook, openRegistry, openRulebook, type EvidencePicker } from "../view/overlays";
import { startBlinking } from "../view/portraits";
import { session } from "../view/session";
import { playKnock, playStamp } from "../view/sfx";
import { bodyText, headerText } from "../view/text";
import { Button, Plaque, addCornerButtons, button, modal, paragraph, parchment } from "../view/ui";

// Layout follows AssetsTODO §2: window zone 0–470 with visitors bottom-anchored
// at the counter line, desk 470–1080 below.
const COUNTER_LINE = 470;
const PIVOT = { x: 960, y: 650 };
const BEAM_HALF = 290;
const PAN_DROP_RADIUS = 190;
const PAN_FLOOR = 178; // from the pan's hanging ring down to where goods rest
const PRESENT_SLOTS = [
  { x: 210, y: 800 },
  { x: 440, y: 805 },
  { x: 240, y: 1000 },
  { x: 470, y: 1000 },
];
// Right of the right pan's reach (it hangs at x≈1250 and takes drops within PAN_DROP_RADIUS),
// so a weight at rest never looks loaded; spaced so each label reads clear of its neighbour's.
const OFFICIAL_SLOTS = [
  { x: 1440, y: 770 },
  { x: 1580, y: 780 },
  { x: 1715, y: 785 },
  { x: 1845, y: 790 },
];
const BOOKS = { rulebook: { x: 80, y: 595 }, registry: { x: 190, y: 595 }, ledger: { x: 300, y: 595 } };
/** The window's free top-left corner holds the HUD: the purse card, then findings below it. */
const HUD = { x: 16, y: 14, width: 520 };
const PURSE_HEIGHT = 190;
/** Portraits shrink to stand under the window's arch, which narrows toward its peak. */
const PORTRAIT = { single: { scale: 0.78, xs: [960] }, pair: { scale: 0.72, xs: [800, 1120] }, bottom: 474 };
const BOWL = { x: 1200, y: 600 };
const SLATE = { x: 1400, y: 600 };
const MAGNIFIER = { x: 1580, y: 610 };
const DRAWER = { x: 760, y: 1030 };
const POUCH = { x: 420, y: 610 };
const STAMP_Y = 950;
const STAMP_DROP_DISTANCE = 120;
const CASE_END_PAUSE = 1600;
/** The speech card in the window's right side, clear of the portraits under the arch. */
const SPEECH = { right: 1886, top: 122, width: 580, inset: 30 };
const DOC_DESK_SCALE = 0.25;
const INK = "#2a1a10";
const DEPTH = { item: 10, dragged: 30, ui: 40, speech: 45, subtitle: 50 };

/** The booth: visitors one at a time, every desk tool, the noon break and the day's end. */
export class BoothScene extends Phaser.Scene {
  private portraits: Phaser.GameObjects.Image[] = [];
  private stopBlinking: (() => void)[] = [];
  private speech!: {
    card: Phaser.GameObjects.Container;
    sheet: Phaser.GameObjects.NineSlice;
    name: Plaque;
    text: Phaser.GameObjects.Text;
    more: Phaser.GameObjects.Text;
  };
  private speechQueue: { speaker: string; line: string; portrait?: string }[] = [];
  private speechTimer?: Phaser.Time.TimerEvent;
  private beam!: Phaser.GameObjects.Image;
  private pans!: Record<Pan, Phaser.GameObjects.Image>;
  private scaleTag!: Plaque;
  private beamAngle = 0;
  private items = new Map<string, Phaser.GameObjects.Image>();
  private homes = new Map<string, { x: number; y: number }>();
  private impressions: Phaser.GameObjects.GameObject[] = [];
  private caseObjects: Phaser.GameObjects.GameObject[] = [];
  private findings?: Phaser.GameObjects.Container;
  private labels = new Map<string, Phaser.GameObjects.Text>();
  private books: Phaser.GameObjects.Image[] = [];
  private compareButton?: Button;
  private compareMarks: { mark: Phaser.GameObjects.Rectangle; target: Phaser.GameObjects.Image }[] = [];
  private purseCard!: {
    layer: Phaser.GameObjects.Container;
    have: Phaser.GameObjects.Text;
    need: Phaser.GameObjects.Text;
    status: Phaser.GameObjects.Text;
    wages: Phaser.GameObjects.Text;
  };
  private subtitle!: Phaser.GameObjects.Text;
  private subtitleTimer?: Phaser.Time.TimerEvent;
  private drawLight!: (t: number) => void;
  private drawer?: Phaser.GameObjects.Image;
  private pouch?: Phaser.GameObjects.Image;
  private noonLayer?: Phaser.GameObjects.Container;
  private overlay?: Phaser.GameObjects.Container;
  private compareTray?: Phaser.GameObjects.Container;
  private picks: { id: string; label: string }[] = [];
  private comparing = false;
  private busy = false;

  constructor() {
    super("booth");
  }

  private get campaign() {
    return session().campaign;
  }

  private get content() {
    return session().content;
  }

  private has(tool: Tool) {
    return hasTool(this.campaign.state, tool);
  }

  create() {
    this.cameras.main.fadeIn(350);
    this.items = new Map();
    this.homes = new Map();
    this.impressions = [];
    this.caseObjects = [];
    this.findings = undefined;
    this.labels = new Map();
    this.books = [];
    this.compareMarks = [];
    this.speechQueue = [];
    this.portraits = [];
    this.stopBlinking = [];
    this.picks = [];
    this.comparing = false;
    this.busy = false;
    this.beamAngle = this.campaign.state.tilt;
    this.overlay = undefined;
    this.noonLayer = undefined;
    this.pouch = undefined;
    this.input.dragDistanceThreshold = 6;

    this.add.image(0, 0, "booth-bazaar-view").setOrigin(0).setDepth(0);
    this.add.image(0, 470, "crowd-passersby_autumn").setOrigin(0, 1).setDepth(0.5).setAlpha(0.8);
    for (let i = 0; i < 2; i++) {
      this.portraits.push(this.add.image(960, COUNTER_LINE, "__DEFAULT").setOrigin(0.5, 1).setDepth(1).setVisible(false));
    }
    this.add.image(0, 0, "booth-window-frame").setOrigin(0).setDepth(2);
    this.addDayCartouche();
    this.add.image(0, COUNTER_LINE, "desk-surface").setOrigin(0).setDepth(3);
    this.add.image(0, 430, "booth-counter").setOrigin(0).setDepth(4);
    this.drawLight = lightBeam(this, 3.5);

    this.buildSpeechCard();

    this.buildScale();
    this.buildTools();
    this.campaign.state.unlocked.verdicts.forEach((verdict, i) => this.addStamp(verdict, i));


    this.subtitle = this.add
      .text(960, 1070, "", bodyText({ fontSize: "28px", color: "#ffffff", backgroundColor: "#000000c0", padding: { x: 14, y: 6 } }))
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.subtitle)
      .setVisible(false);
    addCornerButtons(this, () => this.scene.restart());
    // Day 3+: everything on one pan moves to the other, exposing a scale with unequal arms.
    if (this.has("panSwap")) {
      const swap = () => {
        if (!this.busy) this.send({ type: "swapPans" });
      };
      button(this, PIVOT.x, 545, STRINGS.swapPans, swap, { fontSize: "22px", padding: { x: 12, y: 5 } }).setDepth(DEPTH.ui);
    }
    if (this.has("compare")) {
      // Beside the pan swap, off the desk's painted inkwell (decoration, top right).
      this.compareButton = button(this, 640, 545, STRINGS.compare, () => this.toggleCompare(), { fontSize: "24px", padding: { x: 14, y: 6 } });
      this.compareButton.setDepth(DEPTH.ui);
    }

    this.events.off("wake");
    this.events.on("wake", (_sys: unknown, data?: { events?: CampaignEvent[] }) => this.play(data?.events ?? []));

    this.updatePurse();
    this.drawLight(this.campaign.state.time / TUNING.daylight);
    this.renderFromState();
  }

  /** Rebuilds the booth from the core's state: used on entry and after a restart (e.g. text size). */
  private renderFromState() {
    const state = this.campaign.state;
    if (state.phase === "noon") this.showNoon();
    if (state.currentCase) {
      this.showCase();
      this.say(state.currentCase.visitor.name, state.currentCase.claim);
    }
  }

  // ---- Static desk furniture ------------------------------------------------

  private buildScale() {
    this.add.image(PIVOT.x, 1065, "scale-post").setOrigin(0.5, 1).setDepth(5);
    this.pans = {
      left: this.add.image(0, 0, "scale-pan").setOrigin(0.5, 0).setDepth(6),
      right: this.add.image(0, 0, "scale-pan").setOrigin(0.5, 0).setDepth(6),
    };
    this.beam = this.add.image(PIVOT.x, PIVOT.y, "scale-beam").setDepth(8);
    // Whose scale this is, hung on the post below the beam.
    this.scaleTag = new Plaque(this, PIVOT.x, 905, STRINGS.officialScale, { fontSize: "20px", padding: { x: 12, y: 4 } }).setDepth(7);
    this.positionPans();
  }

  /**
   * The merchant's own balance (copper) replaces the official one (brass) while their case lasts,
   * and the tag on the post says whose scale it is.
   */
  private dressScale() {
    const current = this.campaign.state.currentCase;
    const merchant = !!this.content.cases[current?.id ?? ""]?.scale;
    this.beam.setTexture(merchant ? "merchant-scale-beam" : "scale-beam");
    this.pans.left.setTexture(merchant ? "merchant-scale-pan" : "scale-pan");
    this.pans.right.setTexture(merchant ? "merchant-scale-pan" : "scale-pan");
    this.scaleTag.setText(merchant && current ? STRINGS.merchantScale(current.visitor.name) : STRINGS.officialScale);
    this.scaleTag.setPlaqueTint(merchant ? 0xe0905a : undefined);
  }

  private buildTools() {
    const book = (key: string, at: { x: number; y: number }, open: () => void) => {
      const image = this.add.image(at.x, at.y, key).setDisplaySize(100, 133).setDepth(5).setInteractive({ useHandCursor: true });
      image.on("pointerup", open);
      this.books.push(image);
    };

    book("rulebook_closed", BOOKS.rulebook, () => this.openOverlay(openRulebook(this, this.content, this.campaign.state.unlocked.rules, this.picker())));
    if (this.has("sealRegistry")) book("seal-registry_closed", BOOKS.registry, () => this.openOverlay(openRegistry(this, this.picker())));
    if (this.has("debtorsLedger")) {
      book("debtors-ledger_closed", BOOKS.ledger, () =>
        this.openOverlay(openLedger(this, this.content, this.campaign.state.ledgerNames, this.picker())),
      );
    }

    this.buildPurseCard();

    if (this.has("waterBowl")) this.add.image(BOWL.x, BOWL.y, "water-bowl").setDisplaySize(196, 140).setDepth(5);
    if (this.has("dropSlate")) this.add.image(SLATE.x, SLATE.y, "drop-slate").setDisplaySize(182, 140).setDepth(5);
    if (this.has("magnifier")) {
      const lens = this.add.image(MAGNIFIER.x, MAGNIFIER.y, "magnifier").setDisplaySize(99, 144).setDepth(20).setInteractive({ draggable: true });
      lens.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => lens.setPosition(x, y));
      lens.on("dragend", (pointer: Phaser.Input.Pointer) => {
        dropAt(lens, pointer);
        const target = this.itemUnder(lens.x, lens.y + 40);
        this.tweens.add({ targets: lens, x: MAGNIFIER.x, y: MAGNIFIER.y, duration: 250 });
        if (target && !this.busy) this.send({ type: "magnify", item: target });
      });
    }
    if (this.has("drawer")) {
      const notebookDay = notebookHere(this.content, this.campaign.state);
      const key = this.campaign.state.notebook !== "hidden" ? "drawer_hidden-compartment" : "drawer_closed";
      this.drawer = this.add.image(DRAWER.x, DRAWER.y, key).setScale(0.5).setDepth(4.5);
      if (notebookDay) {
        this.drawer.setInteractive({ useHandCursor: true }).on("pointerup", () => this.openCompartment());
        this.drawer.on("pointerover", () => this.drawer?.setTint(0xfff0c0)).on("pointerout", () => this.drawer?.clearTint());
        if (this.campaign.state.notebook !== "hidden") this.showNotebook();
      }
    }
  }

  private addStamp(verdict: Verdict, slot: number) {
    const home = { x: 1860 - slot * 135, y: STAMP_Y };
    const stamp = this.add.image(home.x, home.y, `stamp_${verdict}`).setDisplaySize(112, 140).setDepth(20).setInteractive({ draggable: true });
    this.add
      .text(home.x, home.y + 74, STRINGS.verdict[verdict], bodyText({ fontSize: "19px", align: "center", wordWrap: { width: 130 } }))
      .setOrigin(0.5, 0)
      .setDepth(20)
      .setShadow(2, 2, "#000", 4);

    stamp.on("dragstart", () => stamp.setDepth(DEPTH.dragged));
    stamp.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => stamp.setPosition(x, y));
    stamp.on("dragend", (pointer: Phaser.Input.Pointer) => {
      dropAt(stamp, pointer);
      const dropped = { x: stamp.x, y: stamp.y };
      this.tweens.add({ targets: stamp, x: home.x, y: home.y, duration: 250, onComplete: () => stamp.setDepth(20) });
      if (this.busy || Phaser.Math.Distance.BetweenPoints(dropped, home) < STAMP_DROP_DISTANCE) return;
      this.stampAt(verdict, dropped);
    });
  }

  // ---- Input → core actions -------------------------------------------------

  private send(action: Action): CampaignEvent[] {
    const events = this.campaign.send(action);
    this.play(events);
    return events;
  }

  private stampAt(verdict: Verdict, at: { x: number; y: number }) {
    const events = this.campaign.send({ type: "stamp", verdict });
    if (events[0]?.type === "actionRefused") return this.play(events);
    // Each impression has its own emblem plus a text label, so verdicts never rely on ink colour.
    const ink = this.add.image(at.x, at.y + 50, `ink_${verdict}`).setDepth(15).setScale(0.6).setAlpha(0);
    const label = this.add
      .text(at.x, at.y + 150, STRINGS.verdict[verdict], bodyText({ fontSize: "26px", backgroundColor: "#00000088", padding: { x: 8, y: 2 } }))
      .setOrigin(0.5, 0)
      .setDepth(15);
    this.impressions.push(ink, label);
    this.tweens.add({ targets: ink, alpha: 0.92, scale: 0.55, duration: 90 });
    this.play(events);
  }

  private makeItem(item: DeskItem, home: { x: number; y: number }) {
    const sprite = this.add.image(home.x, home.y, item.texture).setDepth(DEPTH.item).setInteractive({ draggable: true });
    if (item.kind === "document") sprite.setScale(DOC_DESK_SCALE);
    this.items.set(item.id, sprite);
    this.labels.set(
      item.id,
      this.add
        .text(home.x, home.y, this.itemLabel(item), bodyText({ fontSize: "19px", align: "center", backgroundColor: "#000000b8", padding: { x: 8, y: 3 }, wordWrap: { width: 220 } }))
        .setOrigin(0.5, 0),
    );
    this.homes.set(item.id, home);

    let dragged = false;
    sprite.on("pointerdown", () => (dragged = false));
    sprite.on("dragstart", () => {
      dragged = true;
      sprite.setDepth(DEPTH.dragged);
    });
    sprite.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => sprite.setPosition(x, y));
    sprite.on("dragend", (pointer: Phaser.Input.Pointer) => {
      dropAt(sprite, pointer);
      sprite.setDepth(DEPTH.item);
      if (this.busy) return this.layoutItems();
      const current = this.deskItem(item.id)?.location;
      if (this.near(sprite, BOWL, 110) && this.has("waterBowl")) this.send({ type: "testInBowl", item: item.id });
      else if (this.near(sprite, SLATE, 100) && this.has("dropSlate")) this.send({ type: "testOnSlate", item: item.id });
      else {
        const pan = item.kind === "document" ? undefined : this.panUnder(sprite.x, sprite.y);
        if (pan) this.send({ type: "placeOnPan", item: item.id, pan });
        else if (current !== "desk") this.send({ type: "removeFromPan", item: item.id });
      }
      this.layoutItems();
    });
    sprite.on("pointerup", () => {
      if (dragged || this.busy) return;
      if (this.comparing && item.kind !== "document") return this.pick(item.id, item.label);
      if (item.kind === "document") return this.readDocument(item.id);
      this.send({ type: "tap", item: item.id });
    });
  }

  /**
   * Official weights show their value; a visitor's weights and goods show their name and what the
   * visitor claims they weigh. The true weight is never shown: the scale is how the player finds it.
   */
  private itemLabel(item: DeskItem): string {
    if (item.nominalMass === undefined) return item.label;
    const official = this.content.officialWeights.some((w) => w.id === item.id);
    return official ? STRINGS.mass(item.nominalMass) : `${item.label}\n${STRINGS.claimed(item.nominalMass)}`;
  }

  /** Keeps each label under its item, wherever the item is dragged or weighed. */
  update() {
    for (const [id, label] of this.labels) {
      const sprite = this.items.get(id);
      if (!sprite) continue;
      label.setPosition(sprite.x, sprite.y + sprite.displayHeight / 2 + 2).setDepth(sprite.depth + 0.5);
    }
    for (const { mark, target } of this.compareMarks) {
      mark.setPosition(target.x, target.y).setSize(target.displayWidth + 14, target.displayHeight + 14);
    }
  }

  private readDocument(id: string) {
    const item = this.deskItem(id);
    if (!item) return;
    const warrant = canInspectWarehouse(this.content, this.campaign.state) ? { label: STRINGS.executeWarrant, onClick: () => this.inspectWarehouse() } : undefined;
    this.openOverlay(openDocument(this, item as DeskItem, this.picker(), warrant));
  }

  private inspectWarehouse() {
    const events = this.campaign.send({ type: "inspectWarehouse" });
    if (events[0]?.type === "actionRefused") return this.play(events);
    this.closeOverlay();
    this.play(events.filter((e) => e.type !== "warehouseOpened"));
    this.scene.sleep();
    this.scene.launch("warehouse");
  }

  private openCompartment() {
    if (this.busy) return;
    if (this.campaign.state.notebook === "hidden") {
      const events = this.send({ type: "openCompartment" });
      if (events[0]?.type === "actionRefused") return;
      this.drawer?.setTexture("drawer_hidden-compartment");
      this.showSubtitle(STRINGS.notebookFound, 3000);
      this.showNotebook();
    }
  }

  private showNotebook() {
    const notebook = this.add.image(DRAWER.x, DRAWER.y - 80, "notebook_closed").setDisplaySize(104, 136).setDepth(DEPTH.item + 1);
    notebook.setInteractive({ useHandCursor: true }).on("pointerup", () => {
      const events = this.campaign.send({ type: "readNotebook" });
      const read = events.find((e) => e.type === "notebookRead");
      const pages = read?.type === "notebookRead" ? read.pages : (this.content.days[this.campaign.state.day]?.notebook?.pages ?? []);
      this.openOverlay(openNotebook(this, pages));
    });
  }

  private panUnder(x: number, y: number): Pan | undefined {
    return (["left", "right"] as const).find(
      (pan) => Phaser.Math.Distance.Between(x, y, this.pans[pan].x, this.pans[pan].y + PAN_FLOOR - 40) < PAN_DROP_RADIUS,
    );
  }

  private near(sprite: { x: number; y: number }, at: { x: number; y: number }, radius: number) {
    return Phaser.Math.Distance.BetweenPoints(sprite, at) < radius;
  }

  private itemUnder(x: number, y: number): string | undefined {
    let best: string | undefined;
    let bestDistance = Infinity;
    for (const [id, sprite] of this.items) {
      const d = Phaser.Math.Distance.Between(x, y, sprite.x, sprite.y);
      if (d < Math.max(sprite.displayWidth, sprite.displayHeight) / 2 + 30 && d < bestDistance) {
        best = id;
        bestDistance = d;
      }
    }
    return best;
  }

  private deskItem(id: string) {
    return this.campaign.state.desk.find((item) => item.id === id);
  }

  // ---- Compare mode ---------------------------------------------------------

  private picker(): EvidencePicker {
    return { active: this.comparing, pick: (id, label) => this.pick(id, label) };
  }

  private toggleCompare() {
    if (this.busy || !this.campaign.state.currentCase) return;
    this.comparing = !this.comparing;
    this.picks = [];
    this.drawCompareTray();
  }

  private pick(id: string, label: string) {
    if (!this.comparing || this.picks.some((p) => p.id === id)) return;
    this.picks.push({ id, label });
    this.drawCompareTray();
    if (this.picks.length < 2) return;
    const [a, b] = [this.picks[0]!, this.picks[1]!];
    this.comparing = false;
    this.picks = [];
    this.closeOverlay();
    this.drawCompareTray();
    this.send({ type: "compare", a: a.id, b: b.id });
  }

  /** The tray explains what to pick and shows the picks; what can be picked is outlined in gold. */
  /**
   * Stacks texts and buttons right-aligned on a parchment in the HUD column, starting at `top`.
   * Returns the container, already sized to its contents.
   */
  private hudPanel(top: number, parts: (Phaser.GameObjects.Text | Button)[], depth: number) {
    const right = HUD.x + HUD.width - 26;
    const panel = this.add.container(0, 0).setDepth(depth);
    let y = top + 20;
    for (const part of parts) {
      if (part instanceof Button) part.setPosition(right - part.width / 2, y + part.height / 2);
      else part.setOrigin(1, 0).setPosition(right, y);
      y += part.height + 8;
    }
    panel.add(parchment(this, HUD.x, top, HUD.width, y - top + 14));
    panel.add(parts);
    return panel;
  }

  private drawCompareTray() {
    this.compareTray?.destroy();
    this.compareTray = undefined;
    this.compareMarks.forEach(({ mark }) => mark.destroy());
    this.compareMarks = [];
    this.compareButton?.setText(this.comparing ? STRINGS.comparing : STRINGS.compare);
    this.findings?.setVisible(!this.comparing);
    this.purseCard.layer.setVisible(true);
    if (!this.comparing) return;

    // Over the purse card and above the reading overlays, so the picks stay visible.
    const wrap = { wordWrap: { width: HUD.width - 52 } };
    this.purseCard.layer.setVisible(false);
    this.compareTray = this.hudPanel(HUD.y, [
      this.add.text(0, 0, STRINGS.compareTitle, headerText({ fontSize: "30px", color: INK, padding: { top: 12, bottom: 8 } })),
      this.add.text(0, 0, STRINGS.compareHint, bodyText({ fontSize: "19px", color: INK, ...wrap })),
      this.add.text(0, 0, this.picks.length === 0 ? STRINGS.compareStep1 : STRINGS.compareStep2, bodyText({ fontSize: "21px", color: "#7a3a10", ...wrap })),
      ...this.picks.map((p, i) => this.add.text(0, 0, `${i + 1}. ${p.label}`, bodyText({ fontSize: "20px", color: INK, ...wrap }))),
      button(this, 0, 0, STRINGS.compareCancel, () => this.toggleCompare(), { fontSize: "20px", padding: { x: 10, y: 4 } }),
    ], 300);

    const picked = new Set(this.picks.map((p) => p.id));
    const targets = [...this.books, ...[...this.items].filter(([id]) => !picked.has(id)).map(([, sprite]) => sprite)];
    for (const target of targets) {
      const mark = this.add.rectangle(target.x, target.y, 10, 10).setStrokeStyle(4, 0xffd54a).setDepth(DEPTH.dragged - 1);
      this.tweens.add({ targets: mark, alpha: { from: 1, to: 0.35 }, duration: 700, yoyo: true, repeat: -1 });
      this.compareMarks.push({ mark, target });
    }
  }

  private openOverlay(panel: Phaser.GameObjects.Container) {
    this.overlay?.destroy();
    this.overlay = panel;
  }

  private closeOverlay() {
    if (this.overlay?.active) this.overlay.destroy();
    this.overlay = undefined;
  }

  // ---- Core events → view ---------------------------------------------------

  /** Renders events in order, pausing after each ended case so the verdict can land. */
  private play(events: CampaignEvent[]) {
    let earned = false;
    for (let i = 0; i < events.length; i++) {
      const event = events[i]!;
      switch (event.type) {
        case "visitorArrived":
          this.showCase();
          break;
        case "dialogue":
          this.say(event.speaker, event.line, event.portrait);
          break;
        case "scaleTilted":
          this.tiltBeam(event.angle);
          break;
        case "pansSwapped":
          this.layoutItems();
          break;
        case "knock":
          playKnock(event.sound);
          this.showSubtitle(STRINGS.knockSubtitle[event.sound]);
          break;
        case "bleed":
          playBleed(this, BOWL.x, BOWL.y - 6, event.profile, DEPTH.item - 1);
          this.showSubtitle(STRINGS.bleedCaption[event.profile], 3500);
          break;
        case "drop":
          playDrop(this, SLATE.x, SLATE.y - 10, event.profile, DEPTH.item - 1);
          this.showSubtitle(STRINGS.dropCaption[event.profile], 3500);
          break;
        case "magnified": {
          const texture = event.texture ?? this.deskItem(event.item)?.texture ?? "__DEFAULT";
          this.openOverlay(openLens(this, texture, event.note));
          break;
        }
        case "discrepancyRevealed":
          this.drawFindings();
          this.tweens.add({ targets: this.findings, scale: { from: 1.06, to: 1 }, duration: 400, ease: "Back.Out" });
          break;
        case "sealMatched":
          this.showSubtitle(STRINGS.sealMatched, 4500);
          break;
        case "noConflict":
          this.showSubtitle(STRINGS.noConflict, 4500);
          break;
        case "bribeOffered":
          this.showPouch();
          break;
        case "bribePocketed":
          this.pouch?.destroy();
          this.updatePurse();
          this.coinPopup(STRINGS.taintedGain(event.amount), "#c8a0ff");
          this.showSubtitle(STRINGS.pocketed(event.amount), 2500);
          break;
        case "bribeReturned":
          this.pouch?.destroy();
          this.showSubtitle(STRINGS.returned(event.amount), 2500);
          break;
        case "verdictStamped":
          playStamp();
          this.cameras.main.shake(90, 0.003);
          this.showSubtitle(STRINGS.stampSubtitle);
          break;
        case "advice":
          this.say(this.campaign.state.currentCase?.visitor.name ?? "", event.line);
          break;
        case "wageEarned":
          earned = true;
          this.updatePurse();
          this.coinPopup(STRINGS.coinGain(event.amount), "#a8f0a0");
          this.showSubtitle(STRINGS.wageEarned(event.amount), 1500);
          break;
        case "timeAdvanced":
          this.drawLight(event.time / TUNING.daylight);
          break;
        case "caseEnded": {
          if (!earned) {
            this.showSubtitle(STRINGS.noWage, 1500);
            this.coinPopup(STRINGS.coinNone, "#d0c8c0");
          }
          this.busy = true;
          this.comparing = false;
          this.drawCompareTray();
          const rest = events.slice(i + 1);
          this.time.delayedCall(CASE_END_PAUSE, () => {
            this.clearCase();
            this.busy = false;
            this.play(rest);
          });
          return;
        }
        case "noonBreak":
          this.showNoon();
          break;
        case "dayEnded":
          this.showDayEnd(event, events.find((e) => e.type === "sentHome"));
          return;
        case "endingReached":
          session().route(this);
          return;
        case "actionRefused":
          console.warn(`Refused ${event.action.type}: ${event.reason}`);
          break;
        default:
          break;
      }
    }
  }

  private showCase() {
    const state = this.campaign.state;
    const current = state.currentCase;
    if (!current) return;
    const people = [current.visitor, ...(current.companion ? [current.companion] : [])];
    const fit = people.length === 2 ? PORTRAIT.pair : PORTRAIT.single;
    this.stopBlinking.forEach((stop) => stop());
    this.stopBlinking = [];
    this.portraits.forEach((portrait, i) => {
      const person = people[i];
      portrait.setVisible(!!person);
      if (!person) return;
      portrait.setTexture(person.portrait).setScale(fit.scale).setX(fit.xs[i]!).setAlpha(0).setY(PORTRAIT.bottom + 40);
      this.tweens.add({ targets: portrait, alpha: 1, y: PORTRAIT.bottom, duration: 450, ease: "Sine.Out" });
      this.stopBlinking.push(startBlinking(this, portrait, person.portrait));
    });

    this.dressScale();
    if (this.content.cases[current.id]?.scale) this.showSubtitle(STRINGS.merchantScaleArrived(current.visitor.name), 4500);
    const official = new Set(this.content.officialWeights.map((item) => item.id));
    const presents = state.desk.filter((item) => !official.has(item.id));
    const officials = state.desk.filter((item) => official.has(item.id));
    presents.forEach((item, i) => this.makeItem(item as DeskItem, PRESENT_SLOTS[i % PRESENT_SLOTS.length]!));
    officials.forEach((item, i) => this.makeItem(item as DeskItem, OFFICIAL_SLOTS[i % OFFICIAL_SLOTS.length]!));
    this.beamAngle = state.tilt;
    this.positionPans();
    this.layoutItems();
    if (state.pouch) this.showPouch();
    this.drawFindings();
  }

  private showPouch() {
    this.pouch?.destroy();
    const pouch = this.add.image(POUCH.x, POUCH.y, "bribe-pouch_closed").setDisplaySize(110, 110).setDepth(DEPTH.item + 2);
    pouch.setInteractive({ draggable: true, useHandCursor: true });
    pouch.on("pointerover", () => this.showSubtitle(STRINGS.pouchHint, 2500));
    pouch.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => pouch.setPosition(x, y));
    pouch.on("dragend", (pointer: Phaser.Input.Pointer) => {
      dropAt(pouch, pointer);
      if (this.busy) return pouch.setPosition(POUCH.x, POUCH.y);
      // Back across the desk toward the visitor returns it; into the drawer pockets it.
      if (pouch.y < COUNTER_LINE + 20) this.send({ type: "returnBribe" });
      else if (this.drawer && this.near(pouch, DRAWER, 160)) this.send({ type: "pocketBribe" });
      else this.tweens.add({ targets: pouch, x: POUCH.x, y: POUCH.y, duration: 200 });
    });
    this.pouch = pouch;
  }

  /**
   * Every discrepancy revealed on this case stays listed in the window's left corner, each with
   * an Ask button while its exchange has not been heard.
   */
  private drawFindings() {
    this.findings?.destroy();
    this.findings = undefined;
    const state = this.campaign.state;
    const def = this.content.cases[state.currentCase?.id ?? ""];
    if (!def || state.revealed.length === 0) return;
    const open = new Set(openQuestions(this.content, state).map((d) => d.id));
    const wrap = { wordWrap: { width: HUD.width - 52 } };
    const parts: (Phaser.GameObjects.Text | Button)[] = [
      this.add.text(0, 0, STRINGS.findings, headerText({ fontSize: "30px", color: INK, padding: { top: 12, bottom: 8 } })),
      this.add.text(0, 0, STRINGS.findingsHint, bodyText({ fontSize: "19px", color: "#7a3a10", ...wrap })),
    ];
    for (const id of state.revealed) {
      const note = id.startsWith("forged-seal:") ? STRINGS.forgedSeal : (def.discrepancies ?? []).find((d) => d.id === id)?.note ?? id;
      parts.push(this.add.text(0, 0, `• ${STRINGS.discrepancy(note)}`, bodyText({ fontSize: "21px", color: "#7a1a10", ...wrap })));
      if (open.has(id)) {
        const ask = () => {
          this.send({ type: "question", discrepancy: id });
          this.drawFindings();
        };
        parts.push(button(this, 0, 0, STRINGS.ask, ask, { fontSize: "21px", padding: { x: 16, y: 4 } }));
      }
    }
    const panel = this.hudPanel(HUD.y + PURSE_HEIGHT + 12, parts, DEPTH.speech);
    panel.setVisible(!this.comparing);
    this.findings = panel;
  }

  private say(speaker: string, line: string, portrait?: string) {
    this.speechQueue.push({ speaker, line, ...(portrait && { portrait }) });
    if (!this.speechTimer) this.nextSpeech();
  }

  private nextSpeech() {
    this.speechTimer?.remove();
    this.speechTimer = undefined;
    const next = this.speechQueue.shift();
    if (!next) return;
    const state = this.campaign.state.currentCase;
    const people = state ? [state.visitor, ...(state.companion ? [state.companion] : [])] : [];
    const person = people.find((p) => p.name === next.speaker);
    this.showSpeech(person ? STRINGS.speaker(person.name, person.role) : next.speaker, next.line, this.speechQueue.length > 0);
    if (next.portrait && person) this.portraits[people.indexOf(person)]?.setTexture(next.portrait);
    if (this.speechQueue.length > 0) this.speechTimer = this.time.delayedCall(Math.max(2600, next.line.length * 70), () => this.nextSpeech());
  }

  /**
   * The visitor's words on a parchment card in dark ink, with the speaker on a lapis nameplate
   * set on its top edge. Clicking the card moves on to the next line.
   */
  private buildSpeechCard() {
    const { right, top, width, inset } = SPEECH;
    const card = this.add.container(0, 0).setDepth(DEPTH.speech).setVisible(false);
    const sheet = parchment(this, right - width, top, width, 120).setInteractive({ useHandCursor: true });
    sheet.on("pointerup", () => this.nextSpeech());
    const text = paragraph(this, right - inset, top + 48, "", width - inset * 2, { fontSize: "29px", color: INK, lineSpacing: 8 });
    const more = this.add.text(right - width + inset, 0, STRINGS.speechMore, bodyText({ fontSize: "18px", color: "#7a4a10" })).setOrigin(0, 1);
    this.tweens.add({ targets: more, alpha: { from: 1, to: 0.35 }, duration: 650, yoyo: true, repeat: -1 });
    const name = new Plaque(this, 0, top, "", { fontSize: "22px", padding: { x: 18, y: 8 } });
    card.add([sheet, text, more, name]);
    this.speech = { card, sheet, name, text, more };
  }

  private showSpeech(speaker: string, line: string, more: boolean) {
    const { right, top, width, inset } = SPEECH;
    const s = this.speech;
    s.name.setText(speaker);
    s.name.setX(right - inset - s.name.width / 2);
    s.text.setText(STRINGS.quote(line));
    const bottom = s.text.y + s.text.height + (more ? 40 : 22);
    s.more.setVisible(more).setY(bottom - 10);
    s.sheet.setSize(width, bottom - top + 8);
    s.card.setVisible(true);
  }

  private clearCase() {
    this.stopBlinking.forEach((stop) => stop());
    this.stopBlinking = [];
    for (const portrait of this.portraits) this.tweens.add({ targets: portrait, alpha: 0, y: PORTRAIT.bottom + 40, duration: 350 });
    this.speechQueue = [];
    this.speechTimer?.remove();
    this.speechTimer = undefined;
    this.speech.card.setVisible(false);
    for (const sprite of this.items.values()) sprite.destroy();
    for (const label of this.labels.values()) label.destroy();
    this.items.clear();
    this.labels.clear();
    this.findings?.destroy();
    this.findings = undefined;
    this.homes.clear();
    [...this.impressions, ...this.caseObjects].forEach((obj) => obj.destroy());
    this.impressions = [];
    this.caseObjects = [];
    this.pouch?.destroy();
    this.closeOverlay();
    this.tiltBeam(0);
    this.dressScale();
  }

  private tiltBeam(angle: number) {
    this.tweens.killTweensOf(this);
    this.tweens.add({ targets: this, beamAngle: angle, duration: 900, ease: "Back.Out", onUpdate: () => this.positionPans() });
    // A little sway on the pans as the beam settles.
    for (const pan of Object.values(this.pans)) {
      this.tweens.killTweensOf(pan);
      pan.setAngle(0);
      this.tweens.add({ targets: pan, angle: { from: angle > 0 ? -3 : 3, to: 0 }, duration: 1100, ease: "Sine.InOut" });
    }
  }

  private positionPans() {
    this.beam.setAngle(this.beamAngle);
    const rad = Phaser.Math.DegToRad(this.beamAngle);
    // Each pan hangs at its arm's true length, so a rigged arm sits a little off to an attentive eye.
    const { leftArm, rightArm } = this.campaign.state.scale;
    const mean = (leftArm + rightArm) / 2;
    const reach = (arm: number) => (BEAM_HALF * arm) / mean;
    this.pans.left.setPosition(PIVOT.x - Math.cos(rad) * reach(leftArm), PIVOT.y - Math.sin(rad) * reach(leftArm));
    this.pans.right.setPosition(PIVOT.x + Math.cos(rad) * reach(rightArm), PIVOT.y + Math.sin(rad) * reach(rightArm));
    this.layoutPanItems();
  }

  /** Puts every desk sprite where the core says its item is. */
  private layoutItems() {
    for (const item of this.campaign.state.desk) {
      const sprite = this.items.get(item.id);
      const home = this.homes.get(item.id);
      if (!sprite || !home || item.location !== "desk") continue;
      sprite.setTexture(item.texture);
      this.tweens.add({ targets: sprite, x: home.x, y: home.y, duration: 200 });
    }
    this.layoutPanItems();
  }

  private layoutPanItems() {
    for (const pan of ["left", "right"] as const) {
      const inPan = this.campaign.state.desk.filter((item) => item.location === pan);
      const { x, y } = this.pans[pan];
      inPan.forEach((item, i) => {
        const sprite = this.items.get(item.id);
        if (!sprite || sprite.depth === DEPTH.dragged) return;
        this.tweens.killTweensOf(sprite);
        sprite.setTexture(item.panTexture ?? item.texture);
        const spread = (i - (inPan.length - 1) / 2) * 70;
        sprite.setPosition(x + spread, y + PAN_FLOOR - sprite.displayHeight / 2);
      });
    }
  }

  /** The purse card in the screen's top-left: coins against tonight's bills, today's wages. */
  private buildPurseCard() {
    const { x, y, width } = HUD;
    const right = x + width - 26;
    // Above the noon shutters too: the purse matters all day.
    const layer = this.add.container(0, 0).setDepth(DEPTH.speech + 2);
    layer.add(parchment(this, x, y, width, PURSE_HEIGHT));
    layer.add(this.add.image(x + 58, y + 62, "purse-yusuf").setDisplaySize(84, 84));
    const line = (dy: number, size: number, color = INK) => {
      const text = this.add.text(right, y + dy, "", bodyText({ fontSize: `${size}px`, color })).setOrigin(1, 0);
      layer.add(text);
      return text;
    };
    this.purseCard = { layer, have: line(16, 30), need: line(60, 22), status: line(92, 22), wages: line(124, 19, "#5a3a20") };
    line(152, 18, "#7a4a10").setText(STRINGS.wageHint(TUNING.wagePerCorrectVerdict));
  }

  /** The day's number on the gilt cartouche, hung on the window frame's top beam. */
  private addDayCartouche() {
    this.add.image(960, 44, "ui-day-cartouche").setScale(0.72).setDepth(2.1);
    this.add
      .text(960, 44, STRINGS.debugDay(this.campaign.state.day), bodyText({ fontSize: "24px", color: INK }))
      .setOrigin(0.5)
      .setDepth(2.2);
  }

  /** Coins in the purse against tonight's bills, so every ruling can be weighed in shahi. */
  private updatePurse() {
    const state = this.campaign.state;
    const { clean, tainted } = state.purse;
    const have = clean + tainted;
    const need = tonightsBills(state).reduce((sum, bill) => sum + bill.cost, 0);
    this.purseCard.have.setText(tainted > 0 ? STRINGS.purseSplit(clean, tainted) : STRINGS.purseHave(have));
    this.purseCard.need.setText(STRINGS.tonightNeed(need));
    this.purseCard.status
      .setText(have >= need ? STRINGS.enough : STRINGS.shortBy(need - have))
      .setColor(have >= need ? "#2a6a20" : "#a83a10");
    this.purseCard.wages.setText(STRINGS.wagesSoFar(state.wagesToday));
  }

  /** A coin amount that rises off the purse card and fades: the effect of the last decision. */
  private coinPopup(text: string, color: string) {
    const popup = this.add
      .text(HUD.x + HUD.width / 2, HUD.y + PURSE_HEIGHT + 24, text, bodyText({ fontSize: "36px", color }))
      .setOrigin(0.5)
      .setDepth(DEPTH.subtitle)
      .setShadow(2, 2, "#000", 6);
    this.tweens.add({ targets: popup, y: popup.y + 50, alpha: { from: 1, to: 0 }, delay: 600, duration: 1500, onComplete: () => popup.destroy() });
  }

  private showSubtitle(text: string, ms = 2000) {
    this.subtitleTimer?.remove();
    this.subtitle.setText(text).setVisible(true);
    this.subtitleTimer = this.time.delayedCall(ms, () => this.subtitle.setVisible(false));
  }

  // ---- Noon and sunset -------------------------------------------------------

  private showNoon() {
    this.noonLayer?.destroy();
    const layer = this.add.container(0, 0).setDepth(DEPTH.speech + 1);
    layer.add(this.add.image(0, 0, "booth-shutter-overlay").setOrigin(0));
    layer.add(this.add.image(960, 900, "prop-noon-meal").setScale(0.8));
    layer.add(this.add.rectangle(960, 225, 1000, 300, 0x1a1008, 0.8));
    layer.add(this.add.text(960, 150, STRINGS.noon, headerText({ fontSize: "54px" })).setOrigin(0.5).setShadow(2, 2, "#000", 6));
    layer.add(this.add.text(960, 260, STRINGS.noonHint, bodyText({ fontSize: "28px" })).setOrigin(0.5).setShadow(2, 2, "#000", 4));
    layer.add(button(this, 960, 370, STRINGS.resume, () => {
      layer.destroy();
      this.noonLayer = undefined;
      this.send({ type: "advance" });
    }, { fontSize: "32px" }));
    this.noonLayer = layer;
  }

  /**
   * The supervisor's sunset report: wages, citations, and every wrong verdict of the day with the
   * verdict that was right and why. Long reports turn over onto further pages.
   */
  private showDayEnd(event: Extract<CampaignEvent, { type: "dayEnded" }>, sentHome?: CampaignEvent) {
    this.clearCase();
    const ink = "#2a1a10";
    const panel = modal(this, 120);
    panel.add(this.add.image(960, 510, "menu-panel").setScale(920 / 860));
    panel.add(this.add.text(960, 205, STRINGS.dayEnded(event.day), headerText({ fontSize: "44px", color: ink })).setOrigin(0.5));

    const summary = [
      ...(sentHome?.type === "sentHome" ? [STRINGS.sentHome(sentHome.caseIds.length)] : []),
      STRINGS.dayWages(event.wages),
      STRINGS.moneyPicture(
        this.campaign.state.purse.clean + this.campaign.state.purse.tainted,
        (this.campaign.state.evening?.expenses ?? []).reduce((sum, e) => sum + e.cost, 0),
      ),
      STRINGS.citations(event.citations.length),
      ...(event.docked > 0 ? [STRINGS.docked(event.docked)] : []),
      event.mistakes.length > 0 ? STRINGS.mistakesTitle : STRINGS.noMistakes,
    ];
    type Line = { text: string; size: number; color: string };
    // Each group stays on one page: the summary, then one group per mistake.
    const groups: Line[][] = [summary.map((text) => ({ text, size: 26, color: ink }))];
    for (const m of event.mistakes) {
      const def = this.content.cases[m.caseId];
      const correct = m.correct.map((v) => STRINGS.verdict[v]).join(STRINGS.or);
      groups.push([
        { text: STRINGS.mistakeCase(def?.title ?? m.caseId, event.citations.includes(m.caseId)), size: 25, color: "#7a1a10" },
        { text: STRINGS.mistakeVerdicts(STRINGS.verdict[m.verdict], correct), size: 22, color: ink },
        { text: STRINGS.why(def?.explanation ?? def?.tell ?? ""), size: 21, color: "#4a3020" },
      ]);
    }

    // Lay the groups into pages that fit the parchment.
    const top = 270;
    const bottom = 830;
    const pages: Phaser.GameObjects.Container[] = [];
    let page = this.add.container(0, 0);
    let y = top;
    for (const group of groups) {
      const texts = group.map((line) =>
        paragraph(this, 1225, 0, line.text, 520, { fontSize: `${line.size}px`, color: line.color, lineSpacing: 6 }),
      );
      const height = texts.reduce((sum, t) => sum + t.height + 6, 0);
      if (y + height > bottom && page.length > 0) {
        pages.push(page);
        page = this.add.container(0, 0);
        y = top;
      }
      for (const text of texts) {
        text.setY(y);
        y += text.height + 6;
      }
      page.add(texts);
      y += 14;
    }
    pages.push(page);
    panel.add(pages);

    let current = 0;
    // Below the parchment, right to left: previous, go home, next.
    const prev = button(this, 1240, 1030, STRINGS.prevPage, () => show(current - 1), { fontSize: "24px" });
    const next = button(this, 680, 1030, STRINGS.nextPage, () => show(current + 1), { fontSize: "24px" });
    const show = (index: number) => {
      current = Phaser.Math.Clamp(index, 0, pages.length - 1);
      pages.forEach((p, i) => p.setVisible(i === current));
      prev.setVisible(current > 0);
      next.setVisible(current < pages.length - 1);
    };
    panel.add([prev, next, button(this, 960, 1030, STRINGS.goHome, () => session().route(this), { fontSize: "30px" })]);
    show(0);
  }
}

/**
 * Snaps a dragged object to where the pointer was released. A quick flick can end before the
 * last move is applied, which would otherwise judge the drop short of where the player let go.
 */
function dropAt(object: Phaser.GameObjects.Image, pointer: Phaser.Input.Pointer) {
  object.setPosition(pointer.worldX, pointer.worldY);
}
