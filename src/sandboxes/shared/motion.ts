/** Lerp за кадр: визуал доходит почти до цели за durationMs при 60 fps. */
export function lerpFromDurationMs(durationMs: number, settle = 0.02) {
  const frames = Math.max(1, durationMs / (1000 / 60));
  return 1 - settle ** (1 / frames);
}
