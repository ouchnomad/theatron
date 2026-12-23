import { getTabSlotWidth } from "../shared/tabBarLayout";
import { lerpFromDurationMs } from "../shared/motion";

/** Параметры «Вариант 4. Многоточие+»: док-коллапс + трейл влево; с футером → шеврон. */
export const ELLIPSIS_ROW_H = 48;
export const ELLIPSIS_GAP = 8;
export const ELLIPSIS_COMPACT_TAB = 48;
export const ELLIPSIS_TAB_H_EXPANDED = 54;
export const ELLIPSIS_FAB_EXPANDED = 62;
export const ELLIPSIS_BTN_H_EXPANDED = 56;
export const ELLIPSIS_BTN_H_COMPACT = 56;
/** Диаметр кнопки-шеврона в компактном футере */
export const ELLIPSIS_MORE_SIZE = 56;
export const ELLIPSIS_ISLAND_PAD = 0;
export const ELLIPSIS_COLLAPSE_MS = 480;
export const ELLIPSIS_EXPAND_MS = 480;
/** Запас уезда островка за край при handoff в футер */
export const ELLIPSIS_EXIT_EXTRA = 96;

export type TabBarEllipsisChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

export type TabBarEllipsisTune = {
  collapseMs: number;
  expandMs: number;
  compactTab: number;
  gap: number;
  buttonCompactHeight: number;
  moreSize: number;
  exitExtra: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_ELLIPSIS_TUNE: TabBarEllipsisTune = {
  collapseMs: ELLIPSIS_COLLAPSE_MS,
  expandMs: ELLIPSIS_EXPAND_MS,
  compactTab: ELLIPSIS_COMPACT_TAB,
  gap: ELLIPSIS_GAP,
  buttonCompactHeight: ELLIPSIS_BTN_H_COMPACT,
  moreSize: ELLIPSIS_MORE_SIZE,
  exitExtra: ELLIPSIS_EXIT_EXTRA,
  progressLocked: false,
  progress: 0,
};

export function ellipsisMotion(tune: TabBarEllipsisTune) {
  return {
    lerp: lerpFromDurationMs(tune.collapseMs),
    expandLerp: lerpFromDurationMs(tune.expandMs),
    cssDrive: true,
  } as const;
}

/** CSS-переменные: док-коллапс + дистанция уезда + футерный шеврон */
export function tabBarEllipsisCssVars(
  { tabCount, hasTrailing }: TabBarEllipsisChrome,
  tune: TabBarEllipsisTune = DEFAULT_ELLIPSIS_TUNE,
) {
  const hasTabs = tabCount > 0;
  const compactTab = tune.compactTab;
  const rowH = compactTab + ELLIPSIS_ISLAND_PAD;
  const iconInset = Math.max(0, (compactTab - 24) / 2);
  return {
    "--dock-row-h": `${rowH}px`,
    "--dock-gap": `${tune.gap}px`,
    "--dock-tab-slot": `${rowH}px`,
    "--dock-compact-tab": `${compactTab}px`,
    "--dock-tab-h-expanded": `${ELLIPSIS_TAB_H_EXPANDED}px`,
    "--dock-fab-expanded": `${ELLIPSIS_FAB_EXPANDED}px`,
    "--dock-icon-inset-compact": `${iconInset}px`,
    "--ellipsis-btn-h-expanded": `${ELLIPSIS_BTN_H_EXPANDED}px`,
    "--ellipsis-btn-h-compact": `${tune.buttonCompactHeight}px`,
    "--ellipsis-more-size": `${tune.moreSize}px`,
    "--dock-has-tabs": hasTabs ? "1" : "0",
    "--dock-has-trail": hasTrailing ? "1" : "0",
    "--ellipsis-exit-extra": `${tune.exitExtra}px`,
    "--tabbar-slot-width": getTabSlotWidth(tabCount),
  } as const;
}
