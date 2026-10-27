import type Phaser from "phaser";

// Readable body face for all gameplay text; decorative Nastaliq for headers only.
export const BODY_FONT = '"Vazirmatn", "Tahoma", sans-serif';
export const HEADER_FONT = '"Noto Nastaliq Urdu", "Vazirmatn", serif';

type Style = Phaser.Types.GameObjects.Text.TextStyle;

const TEXT_SCALE_KEY = "muhtasib.textScale";
export const TEXT_SCALES = [0.85, 1, 1.15, 1.3, 1.5];

function readScale(): number {
  try {
    const stored = Number(localStorage.getItem(TEXT_SCALE_KEY));
    return TEXT_SCALES.includes(stored) ? stored : 1;
  } catch {
    return 1;
  }
}

/** The player's text-size option; scales every gameplay text style. */
export let textScale = readScale();

export function setTextScale(scale: number) {
  textScale = scale;
  try {
    localStorage.setItem(TEXT_SCALE_KEY, String(scale));
  } catch {
    // Storage blocked: the setting lasts for this session only.
  }
}

function scaled(style: Style): Style {
  const size = typeof style.fontSize === "string" ? parseFloat(style.fontSize) : (style.fontSize ?? 28);
  return { ...style, fontSize: `${Math.round(size * textScale)}px` };
}

/**
 * Gameplay text: Persian, right to left, at the player's text size. Under `rtl` Phaser mirrors
 * `align`, so the default already sets lines flush right; never pass `align: "right"`.
 */
export const bodyText = (style: Style = {}): Style =>
  scaled({ fontFamily: BODY_FONT, color: "#fff4dc", rtl: true, fontSize: "28px", ...style });

/** Header text. Nastaliq rises and falls far past the line box, so it gets extra padding. */
export const headerText = (style: Style = {}): Style => ({
  fontFamily: HEADER_FONT,
  color: "#f7e3b5",
  rtl: true,
  padding: { top: 24, bottom: 18, left: 24, right: 24 },
  ...style,
});
