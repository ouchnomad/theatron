/** Общая геометрия островка таббара: слот и зазор между табами. */
export const TAB_BAR_GAP = -12;

/** Ширина слота таба / пилюли в TabBarIslandTabList */
export function getTabSlotWidth(tabCount: number, gap = TAB_BAR_GAP) {
  if (tabCount <= 0) return "96px";
  const gapShare = (Math.abs(gap) * (tabCount - 1)) / tabCount;
  const gapOp = gap >= 0 ? "-" : "+";
  return `calc(${100 / tabCount}% ${gapOp} ${gapShare}px)`;
}
