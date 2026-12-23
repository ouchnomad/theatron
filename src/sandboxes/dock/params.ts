import { getTabSlotWidth } from "../shared/tabBarLayout";
import { lerpFromDurationMs } from "../shared/motion";

/** Параметры док-ряда «сжатие при скролле 2». */
export const DOCK_ROW_H = 62;
export const DOCK_GAP = 8;
export const DOCK_TAB_SLOT = 62;
export const DOCK_COMPACT_TAB = 54;
export const DOCK_TAB_H_EXPANDED = 54;
export const DOCK_BTN_H_EXPANDED = 56;
export const DOCK_BTN_H_COMPACT = 54;
export const DOCK_ISLAND_PAD = 8;
/** Текущий lerp 0.08 / 0.075, округлённый до шага слайдера. */
export const DOCK_COLLAPSE_MS = 780;
export const DOCK_EXPAND_MS = 840;

export type TabBarDockChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

export type TabBarDockTune = {
  collapseMs: number;
  expandMs: number;
  compactTab: number;
  gap: number;
  buttonCompactHeight: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_DOCK_TUNE: TabBarDockTune = {
  collapseMs: DOCK_COLLAPSE_MS,
  expandMs: DOCK_EXPAND_MS,
  compactTab: DOCK_COMPACT_TAB,
  gap: DOCK_GAP,
  buttonCompactHeight: DOCK_BTN_H_COMPACT,
  progressLocked: false,
  progress: 0,
};

export function dockMotion(tune: TabBarDockTune) {
  return {
    lerp: lerpFromDurationMs(tune.collapseMs),
    expandLerp: lerpFromDurationMs(tune.expandMs),
    cssDrive: true,
  } as const;
}

/** CSS-переменные для согласованного дока таббара и футера */
export function tabBarDockCssVars(
  { tabCount, hasTrailing }: TabBarDockChrome,
  tune: TabBarDockTune = DEFAULT_DOCK_TUNE,
) {
  const hasTabs = tabCount > 0;
  const compactTab = tune.compactTab;
  const rowH = compactTab + DOCK_ISLAND_PAD;
  const iconInset = Math.max(0, (compactTab - 24) / 2);
  return {
    "--dock-row-h": `${rowH}px`,
    "--dock-gap": `${tune.gap}px`,
    "--dock-tab-slot": `${rowH}px`,
    "--dock-compact-tab": `${compactTab}px`,
    "--dock-tab-h-expanded": `${DOCK_TAB_H_EXPANDED}px`,
    "--dock-icon-inset-compact": `${iconInset}px`,
    "--dock-btn-h-expanded": `${DOCK_BTN_H_EXPANDED}px`,
    "--dock-btn-h-compact": `${tune.buttonCompactHeight}px`,
    "--dock-has-tabs": hasTabs ? "1" : "0",
    "--dock-has-trail": hasTrailing ? "1" : "0",
    "--tabbar-slot-width": getTabSlotWidth(tabCount),
  } as const;
}
