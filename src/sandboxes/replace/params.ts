import { lerpFromDurationMs } from "../shared/motion";

/** Параметры анимации «сжатие при скролле 3». */
export const REPLACE_COLLAPSE_MS = 900;
export const REPLACE_EXPAND_MS = 900;
export const REPLACE_TABBAR_SCALE = 45;
export const REPLACE_HIDE_EXTRA = 24;
export const REPLACE_BTN_H_EXPANDED = 56;
export const REPLACE_BTN_H_COMPACT = 48;

export { lerpFromDurationMs };

export type TabBarReplaceTune = {
  collapseMs: number;
  expandMs: number;
  tabbarScale: number;
  hideExtra: number;
  buttonCompactHeight: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_REPLACE_TUNE: TabBarReplaceTune = {
  collapseMs: REPLACE_COLLAPSE_MS,
  expandMs: REPLACE_EXPAND_MS,
  tabbarScale: REPLACE_TABBAR_SCALE,
  hideExtra: REPLACE_HIDE_EXTRA,
  buttonCompactHeight: REPLACE_BTN_H_COMPACT,
  progressLocked: false,
  progress: 0,
};

export function replaceMotion(tune: TabBarReplaceTune) {
  return {
    lerp: lerpFromDurationMs(tune.collapseMs),
    expandLerp: lerpFromDurationMs(tune.expandMs),
    cssDrive: false,
  } as const;
}
