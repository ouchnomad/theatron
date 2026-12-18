/** Параметры док-ряда «сжатие при скролле 2». */
export const DOCK_ROW_H = 62;
export const DOCK_GAP = 8;
export const DOCK_TAB_SLOT = 62;
export const TAB_BAR_GAP = -12;

/** Ширина слота таба / пилюли в TabBarIslandTabList */
export function getTabSlotWidth(tabCount: number, gap = TAB_BAR_GAP) {
  if (tabCount <= 0) return "96px";
  const gapShare = (Math.abs(gap) * (tabCount - 1)) / tabCount;
  const gapOp = gap >= 0 ? "-" : "+";
  return `calc(${100 / tabCount}% ${gapOp} ${gapShare}px)`;
}

export type TabBarDockChrome = {
  tabCount: number;
  hasTrailing: boolean;
};

/** CSS-переменные для согласованного дока таббара и футера */
export function tabBarDockCssVars({ tabCount, hasTrailing }: TabBarDockChrome) {
  const hasTabs = tabCount > 0;
  return {
    "--dock-row-h": `${DOCK_ROW_H}px`,
    "--dock-gap": `${DOCK_GAP}px`,
    "--dock-tab-slot": `${DOCK_TAB_SLOT}px`,
    "--dock-has-tabs": hasTabs ? "1" : "0",
    "--dock-has-trail": hasTrailing ? "1" : "0",
    "--tabbar-slot-width": getTabSlotWidth(tabCount),
  } as const;
}