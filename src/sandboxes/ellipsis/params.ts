import { lerpFromDurationMs } from "../shared/motion";

/** Параметры «Вариант 4. Многоточие»: футер → троеточие + primary. */
export const ELLIPSIS_COLLAPSE_MS = 560;
export const ELLIPSIS_EXPAND_MS = 560;
export const ELLIPSIS_BTN_H_EXPANDED = 56;
export const ELLIPSIS_BTN_H_COMPACT = 56;
/** Диаметр кнопки «⋯» в компактном состоянии */
export const ELLIPSIS_MORE_SIZE = 56;

export type TabBarEllipsisTune = {
  collapseMs: number;
  expandMs: number;
  buttonCompactHeight: number;
  moreSize: number;
  progressLocked: boolean;
  progress: number;
};

export const DEFAULT_ELLIPSIS_TUNE: TabBarEllipsisTune = {
  collapseMs: ELLIPSIS_COLLAPSE_MS,
  expandMs: ELLIPSIS_EXPAND_MS,
  buttonCompactHeight: ELLIPSIS_BTN_H_COMPACT,
  moreSize: ELLIPSIS_MORE_SIZE,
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

export function tabBarEllipsisCssVars(tune: TabBarEllipsisTune = DEFAULT_ELLIPSIS_TUNE) {
  return {
    "--ellipsis-btn-h-expanded": `${ELLIPSIS_BTN_H_EXPANDED}px`,
    "--ellipsis-btn-h-compact": `${tune.buttonCompactHeight}px`,
    "--ellipsis-more-size": `${tune.moreSize}px`,
  } as const;
}
