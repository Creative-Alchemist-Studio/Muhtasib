import Phaser from "phaser";
import { createCampaign, type Campaign } from "../core/campaign";
import type { CampaignEvent, Content, DeskItem, Pan, Verdict } from "../core/types";
import { STRINGS } from "../strings/fa";
import { startBlinking } from "../view/portraits";
import { playKnock, playStamp } from "../view/sfx";
import { bodyText, headerText } from "../view/text";

// Layout follows AssetsTODO §2: window zone 0–470 with the visitor bottom-anchored
// at the counter line, desk 470–1080 below.
const COUNTER_LINE = 470;
const PIVOT = { x: 960, y: 650 };
const BEAM_HALF = 290;
const PAN_DROP_RADIUS = 190;
const PAN_FLOOR = 178; // from the pan's hanging ring down to where goods rest
const PRESENT_SLOTS = [
  { x: 260, y: 790 },
  { x: 480, y: 990 },
  { x: 620, y: 1010 },
];
const OFFICIAL_SLOTS = [
  { x: 1500, y: 735 },
  { x: 1630, y: 745 },
  { x: 1735, y: 752 },
  { x: 1825, y: 758 },
];
const STAMP_Y = 935;
const STAMP_SLOT_X = [1450, 1630, 1810];
const STAMP_DROP_DISTANCE = 140;
const CASE_END_PAUSE = 1600;
const SPEECH_RIGHT = 1790; // speech is right-aligned, reading toward the visitor

export class BoothScene extends Phaser.Scene {
  private campaign!: Campaign;
  private portrait!: Phaser.GameObjects.Image;
  private stopBlinking = () => {};
  private speakerText!: Phaser.GameObjects.Text;
  private speechText!: Phaser.GameObjects.Text;
  private beam!: Phaser.GameObjects.Image;
  private pans!: Record<Pan, Phaser.GameObjects.Image>;
  private beamAngle = 0;
  private items = new Map<string, Phaser.GameObjects.Image>();
  private homes = new Map<string, { x: number; y: number }>();
  private impressions: Phaser.GameObjects.GameObject[] = [];
  private purseText!: Phaser.GameObjects.Text;
  private subtitle!: Phaser.GameObjects.Text;
  private subtitleTimer?: Phaser.Time.TimerEvent;
  private busy = false;

  constructor(private readonly content: Content) {
    super("booth");
  }

  create() {
    this.items.clear();
    this.homes.clear();
    this.impressions = [];
    this.beamAngle = 0;
    this.busy = false;
    this.input.dragDistanceThreshold = 6;
    this.campaign = createCampaign(this.content);
    const arrival = this.campaign.beginDay(1);

    this.add.image(0, 0, "booth-bazaar-view").setOrigin(0).setDepth(0);
    this.portrait = this.add.image(960, COUNTER_LINE, "__DEFAULT").setOrigin(0.5, 1).setDepth(1).setVisible(false);
    this.add.image(0, 0, "booth-window-frame").setOrigin(0).setDepth(2);
    this.add.image(0, COUNTER_LINE, "desk-surface").setOrigin(0).setDepth(3);
    this.add.image(0, 430, "booth-counter").setOrigin(0).setDepth(4);

    this.speakerText = this.add
      .text(SPEECH_RIGHT, 70, "", headerText({ fontSize: "44px" }))
      .setOrigin(1, 0)
      .setDepth(5)
      .setShadow(2, 2, "#000", 4);
    this.speechText = this.add
      .text(SPEECH_RIGHT, 190, "", bodyText({
        fontSize: "34px",
        align: "right",
        backgroundColor: "#2a1a10cc",
        padding: { x: 18, y: 12 },
        wordWrap: { width: 560 },
      }))
      .setOrigin(1, 0)
      .setDepth(5)
      .setVisible(false);

    this.buildScale();
    this.campaign.state.unlockedVerdicts.forEach((verdict, i) => this.addStamp(verdict, i));

    this.add.image(110, 1000, "purse-yusuf").setDepth(5).setDisplaySize(130, 130);
    this.purseText = this.add
      .text(185, 1000, "", bodyText({ fontSize: "32px" }))
      .setOrigin(0, 0.5)
      .setDepth(5)
      .setShadow(2, 2, "#000", 4);
    this.subtitle = this.add
      .text(960, 1050, "", bodyText({
        fontSize: "30px",
        color: "#ffffff",
        backgroundColor: "#000000b0",
        padding: { x: 14, y: 6 },
      }))
      .setOrigin(0.5, 1)
      .setDepth(50)
      .setVisible(false);

    this.updatePurse();
    this.play(arrival);
  }

  // ---- Static desk furniture ------------------------------------------------

  private buildScale() {
    this.add.image(PIVOT.x, 1065, "scale-post").setOrigin(0.5, 1).setDepth(5);
    this.pans = {
      left: this.add.image(0, 0, "scale-pan").setOrigin(0.5, 0).setDepth(6),
      right: this.add.image(0, 0, "scale-pan").setOrigin(0.5, 0).setDepth(6),
    };
    this.beam = this.add.image(PIVOT.x, PIVOT.y, "scale-beam").setDepth(8);
    this.positionPans();
  }

  private addStamp(verdict: Verdict, slot: number) {
    const home = { x: STAMP_SLOT_X[slot] ?? 1450 + slot * 180, y: STAMP_Y };
    const stamp = this.add.image(home.x, home.y, `stamp_${verdict}`).setDepth(20).setInteractive({ draggable: true });
    this.add
      .text(home.x, home.y + 104, STRINGS.verdict[verdict], bodyText({ fontSize: "24px", align: "center" }))
      .setOrigin(0.5, 0)
      .setDepth(20)
      .setShadow(2, 2, "#000", 4);

    stamp.on("dragstart", () => stamp.setDepth(40));
    stamp.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => stamp.setPosition(x, y));
    stamp.on("dragend", () => {
      const dropped = { x: stamp.x, y: stamp.y };
      this.tweens.add({ targets: stamp, x: home.x, y: home.y, duration: 250, onComplete: () => stamp.setDepth(20) });
      if (this.busy) return;
      if (Phaser.Math.Distance.BetweenPoints(dropped, home) < STAMP_DROP_DISTANCE) return;
      this.stampAt(verdict, dropped);
    });
  }

  // ---- Input → core actions -------------------------------------------------

  private stampAt(verdict: Verdict, at: { x: number; y: number }) {
    const events = this.campaign.send({ type: "stamp", verdict });
    if (events[0]?.type === "actionRefused") return;
    const ink = this.add.image(at.x, at.y + 60, `ink_${verdict}`).setDepth(15).setScale(0.75).setAlpha(0);
    const label = this.add
      .text(at.x, at.y + 175, STRINGS.verdict[verdict], bodyText({
        fontSize: "26px",
        backgroundColor: "#00000088",
        padding: { x: 8, y: 2 },
      }))
      .setOrigin(0.5, 0)
      .setDepth(15);
    this.impressions.push(ink, label);
    this.tweens.add({ targets: ink, alpha: 0.92, scale: 0.7, duration: 90 });
    this.play(events);
  }

  private makeItem(item: DeskItem, home: { x: number; y: number }) {
    const sprite = this.add.image(home.x, home.y, item.texture).setDepth(10).setInteractive({ draggable: true });
    this.items.set(item.id, sprite);
    this.homes.set(item.id, home);

    let dragged = false;
    sprite.on("pointerdown", () => (dragged = false));
    sprite.on("dragstart", () => {
      dragged = true;
      sprite.setDepth(30);
    });
    sprite.on("drag", (_p: Phaser.Input.Pointer, x: number, y: number) => sprite.setPosition(x, y));
    sprite.on("dragend", () => {
      sprite.setDepth(10);
      if (this.busy) return this.layoutItems();
      const pan = this.panUnder(sprite.x, sprite.y);
      const current = this.deskItem(item.id)?.location;
      if (pan) this.play(this.campaign.send({ type: "placeOnPan", item: item.id, pan }));
      else if (current !== "desk") this.play(this.campaign.send({ type: "removeFromPan", item: item.id }));
      this.layoutItems();
    });
    sprite.on("pointerup", () => {
      if (dragged || this.busy) return;
      this.play(this.campaign.send({ type: "tap", item: item.id }));
    });
  }

  private panUnder(x: number, y: number): Pan | undefined {
    return (["left", "right"] as const).find(
      (pan) => Phaser.Math.Distance.Between(x, y, this.pans[pan].x, this.pans[pan].y + PAN_FLOOR - 40) < PAN_DROP_RADIUS,
    );
  }

  private deskItem(id: string) {
    return this.campaign.state.desk.find((item) => item.id === id);
  }

  // ---- Core events → view ---------------------------------------------------

  /** Renders events in order, pausing after each ended case so the verdict can land. */
  private play(events: CampaignEvent[]) {
    let earned = false;
    for (let i = 0; i < events.length; i++) {
      const event = events[i]!;
      switch (event.type) {
        case "visitorArrived":
          this.showVisitor(event.visitor.portrait);
          break;
        case "dialogue":
          this.speak(event.speaker, event.line);
          break;
        case "scaleTilted":
          this.tiltBeam(event.angle);
          break;
        case "knock":
          playKnock(event.sound);
          this.showSubtitle(STRINGS.knockSubtitle[event.sound]);
          break;
        case "verdictStamped":
          playStamp();
          this.cameras.main.shake(90, 0.003);
          this.showSubtitle(STRINGS.stampSubtitle);
          break;
        case "wageEarned":
          earned = true;
          this.updatePurse();
          this.showSubtitle(STRINGS.wageEarned(event.amount), 1500);
          break;
        case "caseEnded": {
          if (!earned) this.showSubtitle(STRINGS.noWage, 1500);
          this.busy = true;
          const rest = events.slice(i + 1);
          this.time.delayedCall(CASE_END_PAUSE, () => {
            this.clearCase();
            this.busy = false;
            this.play(rest);
          });
          return;
        }
        case "dayEnded":
          this.showDayEnd(event.day);
          break;
        case "actionRefused":
          console.warn(`Refused ${event.action.type}: ${event.reason}`);
          break;
      }
    }
  }

  private showVisitor(portrait: string) {
    this.portrait.setTexture(portrait).setVisible(true).setAlpha(0).setY(COUNTER_LINE + 40);
    this.tweens.add({ targets: this.portrait, alpha: 1, y: COUNTER_LINE, duration: 450, ease: "Sine.Out" });
    this.stopBlinking();
    this.stopBlinking = startBlinking(this, this.portrait, portrait);

    const official = new Set(this.content.officialWeights.map((item) => item.id));
    const presents = this.campaign.state.desk.filter((item) => !official.has(item.id));
    const officials = this.campaign.state.desk.filter((item) => official.has(item.id));
    presents.forEach((item, i) => this.makeItem(item, PRESENT_SLOTS[i % PRESENT_SLOTS.length]!));
    officials.forEach((item, i) => this.makeItem(item, OFFICIAL_SLOTS[i % OFFICIAL_SLOTS.length]!));
  }

  private speak(speaker: string, line: string) {
    const visitor = this.campaign.state.currentCase?.visitor;
    this.speakerText.setText(visitor ? STRINGS.speaker(speaker, visitor.role) : speaker);
    this.speechText.setText(STRINGS.quote(line)).setVisible(true);
  }

  private clearCase() {
    this.stopBlinking();
    this.tweens.add({ targets: this.portrait, alpha: 0, y: COUNTER_LINE + 40, duration: 350 });
    this.speakerText.setText("");
    this.speechText.setVisible(false);
    for (const sprite of this.items.values()) sprite.destroy();
    this.items.clear();
    this.homes.clear();
    for (const obj of this.impressions) obj.destroy();
    this.impressions = [];
    this.tiltBeam(this.campaign.state.tilt);
  }

  private tiltBeam(angle: number) {
    this.tweens.killTweensOf(this);
    this.tweens.add({
      targets: this,
      beamAngle: angle,
      duration: 900,
      ease: "Back.Out",
      onUpdate: () => this.positionPans(),
    });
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
    const dx = Math.cos(rad) * BEAM_HALF;
    const dy = Math.sin(rad) * BEAM_HALF;
    this.pans.left.setPosition(PIVOT.x - dx, PIVOT.y - dy);
    this.pans.right.setPosition(PIVOT.x + dx, PIVOT.y + dy);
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
        if (!sprite || sprite.depth === 30) return; // being dragged
        this.tweens.killTweensOf(sprite);
        sprite.setTexture(item.panTexture ?? item.texture);
        const spread = (i - (inPan.length - 1) / 2) * 70;
        sprite.setPosition(x + spread, y + PAN_FLOOR - sprite.height / 2);
      });
    }
  }

  private purseTotal() {
    const { clean, tainted } = this.campaign.state.purse;
    return clean + tainted;
  }

  private updatePurse() {
    this.purseText.setText(STRINGS.purse(this.purseTotal()));
  }

  private showSubtitle(text: string, ms = 2000) {
    this.subtitleTimer?.remove();
    this.subtitle.setText(text).setVisible(true);
    this.subtitleTimer = this.time.delayedCall(ms, () => this.subtitle.setVisible(false));
  }

  private showDayEnd(day: number) {
    this.add.rectangle(960, 540, 1920, 1080, 0x000000, 0.6).setDepth(90).setInteractive();
    this.add
      .text(960, 420, STRINGS.dayEnded(day), headerText({ fontSize: "64px" }))
      .setOrigin(0.5)
      .setDepth(91);
    this.add
      .text(960, 540, STRINGS.purse(this.purseTotal()), bodyText({ fontSize: "40px" }))
      .setOrigin(0.5)
      .setDepth(91);
    const again = this.add
      .text(960, 660, STRINGS.playAgain, bodyText({
        fontSize: "36px",
        color: "#2a1a10",
        backgroundColor: "#f7e3b5",
        padding: { x: 24, y: 12 },
      }))
      .setOrigin(0.5)
      .setDepth(91)
      .setInteractive({ useHandCursor: true });
    again.on("pointerup", () => this.scene.restart());
  }
}
