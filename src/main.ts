import Phaser from "phaser";
import { loadContent } from "./content/load";
import { BoothScene } from "./scenes/BoothScene";
import { CrierScene } from "./scenes/CrierScene";
import { EndingScene } from "./scenes/EndingScene";
import { HomeScene } from "./scenes/HomeScene";
import { MenuScene } from "./scenes/MenuScene";
import { PreloadScene } from "./scenes/PreloadScene";
import { PrologueScene } from "./scenes/PrologueScene";
import { WarehouseScene } from "./scenes/WarehouseScene";
import { initSession, session } from "./view/session";

async function boot() {
  let content;
  try {
    content = loadContent();
  } catch (error) {
    // Refuse to run on broken content, and say why.
    const box = document.createElement("pre");
    box.id = "content-error";
    box.textContent = String(error instanceof Error ? error.message : error);
    document.getElementById("game")!.replaceWith(box);
    return;
  }
  initSession(content);

  // Phaser measures text on creation, so the web fonts must be ready first. The
  // sample text makes the browser fetch the Arabic-script subset, not just Latin.
  const sample = "عباس بقال ۱۲۳";
  await Promise.allSettled([
    document.fonts.load('400 32px "Vazirmatn"', sample),
    document.fonts.load('400 48px "Noto Nastaliq Urdu"', sample),
    document.fonts.load('700 48px "Noto Nastaliq Urdu"', sample),
  ]);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    backgroundColor: "#000000",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 1920, height: 1080 },
    input: { activePointers: 2 },
    scene: [PreloadScene, MenuScene, PrologueScene, CrierScene, BoothScene, WarehouseScene, HomeScene, EndingScene],
  });
  if (import.meta.env.DEV) Object.assign(window, { game, session });
}

void boot();
