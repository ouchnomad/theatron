import { getTabSlotWidth } from "../shared/tabBarLayout";
import { lerpFromDurationMs } from "../shared/motion";

/** Параметры «Вариант 5. Поэтапный»: док-коллапс + разъезд при футере. */
export const STAGED_ROW_H = 48;
export const STAGED_GAP = 8;
export const STAGED_COMPACT_TAB = 48;
export const STAGED_TAB_H_EXPANDED = 54;
export const STAGED_BTN_H_EXPANDED = 56;
export const STAGED_BTN_H_COMPACT = 48;
/** Без запаса: при скролле таб и трейл одинаково 48px */
export const STAGED_ISLAND_PAD = 0;
export const STAGED_COLLAPSE_MS = 900;
export const STAGED_EXPAND_MS = 960;
/** Запас уезда оставшихся кусков за край экрана */
export const STAGED_EXIT_EXTRA = 96;

export type TabBarStagedChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

export type TabBarStagedTune = {
  collapseMs: number;
  expandMs: number;
  compactTab: number;
  gap: number;
  buttonCompactHeight: number;
  exitExtra: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_STAGED_TUNE: TabBarStagedTune = {
  collapseMs: STAGED_COLLAPSE_MS,
  expandMs: STAGED_EXPAND_MS,
  compactTab: STAGED_COMPACT_TAB,
  gap: STAGED_GAP,
  buttonCompactHeight: STAGED_BTN_H_COMPACT,
  exitExtra: STAGED_EXIT_EXTRA,
  progressLocked: false,
  progress: 0,
};

export function stagedMotion(tune: TabBarStagedTune) {
  return {
    lerp: lerpFromDurationMs(tune.collapseMs),
    expandLerp: lerpFromDurationMs(tune.expandMs),
    cssDrive: true,
  } as const;
}

/** CSS-переменные: док-коллапс + дистанция разъезда */
export function tabBarStagedCssVars(
  { tabCount, hasTrailing }: TabBarStagedChrome,
  tune: TabBarStagedTune = DEFAULT_STAGED_TUNE,
) {
  const hasTabs = tabCount > 0;
  const compactTab = tune.compactTab;
  const rowH = compactTab + STAGED_ISLAND_PAD;
  const iconInset = Math.max(0, (compactTab - 24) / 2);
  return {
    "--dock-row-h": `${rowH}px`,
    "--dock-gap": `${tune.gap}px`,
    "--dock-tab-slot": `${rowH}px`,
    "--dock-compact-tab": `${compactTab}px`,
    "--dock-tab-h-expanded": `${STAGED_TAB_H_EXPANDED}px`,
    "--dock-icon-inset-compact": `${iconInset}px`,
    "--dock-btn-h-expanded": `${STAGED_BTN_H_EXPANDED}px`,
    "--dock-btn-h-compact": `${tune.buttonCompactHeight}px`,
    "--dock-has-tabs": hasTabs ? "1" : "0",
    "--dock-has-trail": hasTrailing ? "1" : "0",
    "--staged-exit-extra": `${tune.exitExtra}px`,
    "--tabbar-slot-width": getTabSlotWidth(tabCount),
  } as const;
}
