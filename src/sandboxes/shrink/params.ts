import { getTabSlotWidth, TAB_BAR_GAP } from "../shared/tabBarLayout";
import { lerpFromDurationMs } from "../shared/motion";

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

/** Длительности по умолчанию (мс → lerp) */
export const SHRINK_COLLAPSE_MS = 720;
export const SHRINK_EXPAND_MS = 640;

export type TabBarShrinkChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

export type TabBarShrinkTune = {
  collapseMs: number;
  expandMs: number;
  compactTab: number;
  compactFab: number;
  compactSlot: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_SHRINK_TUNE: TabBarShrinkTune = {
  collapseMs: SHRINK_COLLAPSE_MS,
  expandMs: SHRINK_EXPAND_MS,
  compactTab: SHRINK_COMPACT_TAB_H,
  compactFab: SHRINK_COMPACT_FAB,
  compactSlot: SHRINK_COMPACT_TAB_W,
  progressLocked: false,
  progress: 0,
};

export function shrinkMotion(tune: TabBarShrinkTune) {
  return {
    lerp: lerpFromDurationMs(tune.collapseMs),
    expandLerp: lerpFromDurationMs(tune.expandMs),
    cssDrive: true,
  } as const;
}

type ShrinkPreset = {
  /** margin-left между табами в компакте */
  compactGapPx: number;
  /** Зазор таблист ↔ трейл в компакте */
  trailGapPx: number;
};

function presetKey(tabCount: number, hasTrailing: boolean) {
  return `${tabCount}${hasTrailing ? "t" : ""}`;
}

/*
 * Подбор overlap/зазора: чем больше табов, тем сильнее overlap в компакте.
 * Ширина слота и высоты — из tune, не из пресета.
 */
const SHRINK_PRESETS: Record<string, ShrinkPreset> = {
  "0": { compactGapPx: 0, trailGapPx: 0 },
  "0t": { compactGapPx: 0, trailGapPx: 0 },
  "1": { compactGapPx: 0, trailGapPx: 0 },
  "1t": { compactGapPx: 8, trailGapPx: 8 },
  "2": { compactGapPx: 4, trailGapPx: 0 },
  "2t": { compactGapPx: 6, trailGapPx: 8 },
  "3": { compactGapPx: -4, trailGapPx: 0 },
  "3t": { compactGapPx: -6, trailGapPx: 8 },
  "4": { compactGapPx: -8, trailGapPx: 0 },
  "4t": { compactGapPx: -8, trailGapPx: 8 },
};

function getShrinkPreset({ tabCount, hasTrailing }: TabBarShrinkChrome): ShrinkPreset {
  const key = presetKey(tabCount, hasTrailing);
  return SHRINK_PRESETS[key] ?? SHRINK_PRESETS["4t"];
}

/** CSS-переменные морфа «Вариант 1» для конфигурации табов + tune */
export function tabBarShrinkCssVars(
  chrome: TabBarShrinkChrome,
  tune: TabBarShrinkTune = DEFAULT_SHRINK_TUNE,
) {
  const preset = getShrinkPreset(chrome);
  const compactTab = tune.compactTab;
  const compactFab = tune.compactFab;
  const compactSlot = tune.compactSlot;
  const tabDelta = SHRINK_EXPANDED_TAB_H - compactTab;
  const fabDelta = SHRINK_EXPANDED_FAB - compactFab;
  const iconInset = Math.max(0, (compactTab - 24) / 2);
  const iconInsetX = Math.max(6, (compactSlot - 24) / 2);

  return {
    "--tabbar-slot-width": getTabSlotWidth(chrome.tabCount),
    "--tabbar-shrink-compact-slot": `${compactSlot}px`,
    /** Как overlap DS (−12px), иначе в первом кадре морфа контент прыгает */
    "--tabbar-shrink-gap-expanded": `${TAB_BAR_GAP}px`,
    "--tabbar-shrink-gap-compact": `${preset.compactGapPx}px`,
    "--tabbar-shrink-icon-inset": `${iconInset}px`,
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
    "--tabbar-shrink-frame-min-compact": `${compactSlot}px`,
    /** Как max-width таба в DS — иначе morph@0 шире idle и рвёт старт */
    "--tabbar-shrink-frame-max-expanded": "96px",
  } as const;
}
