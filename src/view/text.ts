import type Phaser from "phaser";

// Readable body face for all gameplay text; decorative Nastaliq for headers only.
export const BODY_FONT = '"Vazirmatn", "Tahoma", sans-serif';
export const HEADER_FONT = '"Noto Nastaliq Urdu", "Vazirmatn", serif';

type Style = Phaser.Types.GameObjects.Text.TextStyle;

/** Gameplay text: Persian, right to left. */
export const bodyText = (style: Style = {}): Style => ({ fontFamily: BODY_FONT, color: "#fff4dc", rtl: true, ...style });

/** Header text. Nastaliq rises and falls far past the line box, so it gets extra padding. */
export const headerText = (style: Style = {}): Style => ({
  fontFamily: HEADER_FONT,
  color: "#f7e3b5",
  rtl: true,
  padding: { top: 24, bottom: 18, left: 24, right: 24 },
  ...style,
});
