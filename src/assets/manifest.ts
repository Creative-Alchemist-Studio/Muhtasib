// Texture key → file, using the AssetsTODO IDs (ID = file basename = Phaser key).
// Sizes are the 1× sizes listed in AssetsTODO; a missing PNG is drawn as a
// placeholder box of that size, so add an entry here before the art exists.

export interface AssetEntry {
  path: string;
  width: number;
  height: number;
}

const entry = (path: string, width: number, height: number): AssetEntry => ({ path, width, height });

export const ASSET_MANIFEST: Record<string, AssetEntry> = {
  // Booth (AssetsTODO §5)
  "booth-bazaar-view": entry("assets/booth/booth-bazaar-view.png", 1920, 470),
  "booth-window-frame": entry("assets/booth/booth-window-frame.png", 1920, 470),
  "booth-counter": entry("assets/booth/booth-counter.png", 1920, 90),
  "desk-surface": entry("assets/booth/desk-surface.png", 1920, 610),

  // Scale & weights (§6)
  "scale-post": entry("assets/tools/scale-post.png", 220, 420),
  "scale-beam": entry("assets/tools/scale-beam.png", 620, 60),
  "scale-pan": entry("assets/tools/scale-pan.png", 260, 220),
  "weight-official_1-man": entry("assets/tools/weight-official_1-man.png", 120, 110),
  "weight-official_half-man": entry("assets/tools/weight-official_half-man.png", 96, 90),
  "weight-official_quarter-man": entry("assets/tools/weight-official_quarter-man.png", 80, 74),
  "weight-official_eighth-man": entry("assets/tools/weight-official_eighth-man.png", 64, 60),
  "weight-stone": entry("assets/tools/weight-stone.png", 120, 110),

  // Stamps & verdicts (§6)
  "stamp_approve": entry("assets/stamps/stamp_approve.png", 160, 200),
  "stamp_reject": entry("assets/stamps/stamp_reject.png", 160, 200),
  "stamp_fine": entry("assets/stamps/stamp_fine.png", 160, 200),
  "stamp_advice": entry("assets/stamps/stamp_advice.png", 160, 200),
  "stamp_order-to-sell": entry("assets/stamps/stamp_order-to-sell.png", 160, 200),
  "stamp_refer": entry("assets/stamps/stamp_refer.png", 160, 200),
  "ink_approve": entry("assets/stamps/ink_approve.png", 280, 280),
  "ink_reject": entry("assets/stamps/ink_reject.png", 280, 280),
  "ink_fine": entry("assets/stamps/ink_fine.png", 280, 280),
  "ink_advice": entry("assets/stamps/ink_advice.png", 280, 280),
  "ink_order-to-sell": entry("assets/stamps/ink_order-to-sell.png", 280, 280),
  "ink_refer": entry("assets/stamps/ink_refer.png", 280, 280),

  // Coins & purse (§6)
  "coin-shahi": entry("assets/coins/coin-shahi.png", 64, 64),
  "purse-yusuf": entry("assets/coins/purse-yusuf.png", 160, 160),

  // Goods (§8)
  "goods-sack_rice": entry("assets/goods/goods-sack_rice.png", 220, 260),
  "goods-heap_rice": entry("assets/goods/goods-heap_rice.png", 180, 80),

  // One-off visitors (§9.2), each with a blink frame
  "abbas-grocer": entry("assets/characters/abbas-grocer.png", 384, 512),
  "abbas-grocer_blink": entry("assets/characters/abbas-grocer_blink.png", 384, 512),
};
