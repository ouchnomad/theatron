/** Скорость морфа «сжатие при скролле 1». */
export const SHRINK_LERP = 0.16;
export const SHRINK_EXPAND_LERP = 0.24;

export const SHRINK_MOTION = {
  lerp: SHRINK_LERP,
  expandLerp: SHRINK_EXPAND_LERP,
  cssDrive: true,
} as const;
