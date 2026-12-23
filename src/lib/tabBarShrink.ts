import type { AnimationSettings } from "./animation";
import { getTabSlotWidth, TAB_BAR_GAP } from "./tabBarDock";

/** Высота пилюли таба: развёрнуто (DS) → компакт */
export const SHRINK_EXPANDED_TAB_H = 54;
export const SHRINK_COMPACT_TAB_H = 36;
export const SHRINK_EXPANDED_FAB = 62;
export const SHRINK_COMPACT_FAB = 36;

/** Отступы root от края экрана: в превью 12px по бокам, в компакте — 20px со всех сторон (снизу тоже) */
export const SHRINK_ROOT_PX_EXPANDED = 12;
export const SHRINK_ROOT_PX_COMPACT = 20;
export const SHRINK_ROOT_PB_COMPACT = 20;

/** Компактный таб: ширина слота и пилюли, высота — SHRINK_COMPACT_TAB_H */
export const SHRINK_COMPACT_TAB_W = 44;

export type TabBarShrinkChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

type ShrinkPreset = {
  /** margin-left между табами в компакте */
  compactGapPx: number;
  /** Ширина слота таба в компакте */
  compactSlotPx: number;
  /** Вертикальный отступ иконки в компакте (24px иконка в 36px по высоте) */
  iconInsetPx: number;
  /** Зазор таблист ↔ трейл в компакте */
  trailGapPx: number;
};

function presetKey(tabCount: number, hasTrailing: boolean) {
  return `${tabCount}${hasTrailing ? "t" : ""}`;
}

/*
 * Подбор под суммарную ширину островка: чем больше табов, тем сильнее overlap в компакте.
 * 2 таба + трейл (fill) — меньший зазор, т.к. пилюли шире в развёрнутом состоянии.
 */
const compactTabW = SHRINK_COMPACT_TAB_W;

const SHRINK_PRESETS: Record<string, ShrinkPreset> = {
  "0": { compactGapPx: 0, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "0t": { compactGapPx: 0, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "1": { compactGapPx: 0, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "1t": { compactGapPx: 8, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 8 },
  "2": { compactGapPx: 4, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "2t": { compactGapPx: 6, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 8 },
  "3": { compactGapPx: -4, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "3t": { compactGapPx: -6, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 8 },
  "4": { compactGapPx: -8, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 0 },
  "4t": { compactGapPx: -8, compactSlotPx: compactTabW, iconInsetPx: 6, trailGapPx: 8 },
};

function getShrinkPreset({ tabCount, hasTrailing }: TabBarShrinkChrome): ShrinkPreset {
  const key = presetKey(tabCount, hasTrailing);
  return SHRINK_PRESETS[key] ?? SHRINK_PRESETS["4t"];
}

/** CSS-переменные морфа «сжатие при скролле 1» для конкретной конфигурации табов */
export function tabBarShrinkCssVars(chrome: TabBarShrinkChrome, tune: AnimationSettings) {
  const preset = getShrinkPreset(chrome);
  const tabDelta = SHRINK_EXPANDED_TAB_H - tune.tabHeight;
  const fabDelta = SHRINK_EXPANDED_FAB - tune.compactFab;
  const iconInsetX = Math.max(6, (tune.compactSlot - 24) / 2);

  return {
    "--tabbar-slot-width": getTabSlotWidth(chrome.tabCount),
    "--tabbar-shrink-compact-slot": `${tune.compactSlot}px`,
    "--tabbar-shrink-gap-expanded": `${TAB_BAR_GAP}px`,
    "--tabbar-shrink-gap-compact": `${preset.compactGapPx}px`,
    "--tabbar-shrink-icon-inset": `${(tune.tabHeight - 24) / 2}px`,
    "--tabbar-shrink-icon-inset-x": `${iconInsetX}px`,
    "--tabbar-shrink-trail-gap": `${preset.trailGapPx}px`,
    "--tabbar-shrink-tab-h-expanded": `${SHRINK_EXPANDED_TAB_H}px`,
    "--tabbar-shrink-tab-h-delta": `${tabDelta}px`,
    "--tabbar-shrink-fab-delta": `${fabDelta}px`,
    "--tabbar-shrink-root-px-expanded": `${SHRINK_ROOT_PX_EXPANDED}px`,
    "--tabbar-shrink-root-px-compact": `${SHRINK_ROOT_PX_COMPACT}px`,
    "--tabbar-shrink-root-px-delta": `${SHRINK_ROOT_PX_COMPACT - SHRINK_ROOT_PX_EXPANDED}px`,
    "--tabbar-shrink-root-pb-compact": `${SHRINK_ROOT_PB_COMPACT}px`,
    "--tabbar-shrink-frame-min-expanded": "54px",
    "--tabbar-shrink-frame-min-compact": `${tune.compactSlot}px`,
  } as const;
}