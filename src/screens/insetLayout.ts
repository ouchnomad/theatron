export type BuildVersion = "as-is" | "to-be";
export type PlatformSystem = "ios" | "android";
export type PlatformMode = "pwa" | "native" | "web";
export type Technology = "host" | "multistep" | "sdui" | "multistep-sdui";

export type PreviewScenario = {
  version: BuildVersion;
  system: PlatformSystem;
  mode: PlatformMode;
  technology: Technology;
  useBottomSafeArea: boolean;
  addSafeAreaInsets: boolean;
};

export const HOST_SIDE_GAP = 20;
export const FOOTER_TOP_GAP = 20;
export const FOOTER_TABBAR_GAP = 8;
const HOST_EXTRA_INSET = 12;
const LEGACY_MULTISTEP_INSET = 82;

function isLegacyAndroid(scenario: PreviewScenario) {
  return scenario.system === "android" && scenario.mode === "native" && scenario.version === "as-is";
}

function isSdui(technology: Technology) {
  return technology === "sdui" || technology === "multistep-sdui";
}

export function getSafeAreaSupport(scenario: PreviewScenario) {
  const use = scenario.mode === "native" || (scenario.version === "to-be" && isSdui(scenario.technology));
  return { use, add: use && !isLegacyAndroid(scenario) };
}

export function getPlatformGeometry(scenario: PreviewScenario, homeHeight: number, browserHeight: number) {
  const native = scenario.mode === "native";
  const browserBottom = scenario.mode === "web" ? homeHeight + browserHeight : 0;
  const tabbarBottom = native ? homeHeight : browserBottom;
  const sheetBottom = isLegacyAndroid(scenario) ? homeHeight : browserBottom;
  const tabbarPadding = native
    ? (scenario.system === "android" ? 7 : homeHeight > 0 ? 0 : 20)
    : 20;
  return { sheetBottom, tabbarBottom, tabbarPadding };
}

function getCompensation(scenario: PreviewScenario, tabbarInset: number, safeArea: number) {
  const { mode, technology, version } = scenario;
  const { useBottomSafeArea, addSafeAreaInsets } = scenario;

  if (mode === "native") {
    if (!useBottomSafeArea) return { clip: safeArea, inset: 0 };
    if (isLegacyAndroid(scenario)) return { clip: 0, inset: 0 };
    return { clip: 0, inset: addSafeAreaInsets ? safeArea : 0 };
  }

  if (tabbarInset === 0) return { clip: 0, inset: 0 };
  const hostInset = tabbarInset + HOST_EXTRA_INSET;
  if (technology === "host") return { clip: 0, inset: hostInset, hostInset };
  if (technology === "multistep") {
    return { clip: 0, inset: version === "as-is" ? LEGACY_MULTISTEP_INSET : tabbarInset };
  }
  if (version === "as-is") return { clip: hostInset, inset: 0, hostInset };
  return { clip: 0, inset: !useBottomSafeArea || addSafeAreaInsets ? tabbarInset : 0 };
}

export function getContentLayout(
  scenario: PreviewScenario,
  geometry: ReturnType<typeof getPlatformGeometry>,
  { homeHeight, tabbarHeight, footerHeight, footerGap, bottomPadding }: {
    bottomPadding: number;
    homeHeight: number;
    tabbarHeight: number;
    footerHeight: number;
    footerGap: number;
  },
) {
  const { sheetBottom, tabbarBottom } = geometry;
  // Высота таббара включает его собственный отступ снизу, но вычисляется от границы шторки.
  const tabbarInset = tabbarHeight > 0 ? tabbarBottom + tabbarHeight - sheetBottom : 0;
  const safeArea = Math.max(homeHeight - sheetBottom, tabbarInset);
  const { clip, inset, hostInset = 0 } = getCompensation(scenario, tabbarInset, safeArea);
  const scrollClip = sheetBottom + clip;
  const contractInset = isLegacyAndroid(scenario) && scenario.useBottomSafeArea && tabbarInset > 0
    ? tabbarInset + Math.max(0, 32 - bottomPadding)
    : 0;
  const contentBase = scrollClip + inset + contractInset;
  const support = getSafeAreaSupport(scenario);
  const automatic = support.add && scenario.useBottomSafeArea && scenario.addSafeAreaInsets;
  const containerInset = scenario.mode !== "native" && scenario.version === "to-be" &&
    (scenario.technology === "multistep" || (support.use && !scenario.useBottomSafeArea));
  const iosSafeArea = scenario.mode === "native" && scenario.system === "ios" ? safeArea : 0;

  let footerBottom = contentBase;
  if (scenario.version === "to-be") {
    // У HostUI 12 px остаются в резерве списка. Зазор островка отсчитывается от таббара.
    const hostExtra = scenario.mode !== "native" && scenario.technology === "host" && tabbarInset > 0
      ? HOST_EXTRA_INSET : 0;
    footerBottom += footerGap - hostExtra;
  } else if (scenario.mode === "native" && scenario.technology !== "multistep" &&
    tabbarInset > 0 && clip + inset >= tabbarInset) {
    // В ASIS внешние 12 px и внутренний отступ футера образуют зазор до таббара.
    footerBottom += HOST_EXTRA_INSET;
  }

  // В SDUI абсолютный футер компенсируется отступом самого контента.
  const footerOverlap = footerHeight > 0 ? Math.max(0, footerBottom + footerHeight - contentBase) : 0;
  const contentFooterGap = isSdui(scenario.technology) ? footerOverlap : 0;
  return {
    scrollClip,
    autoInsetBoundary: automatic && inset > 0 ? contentBase : 0,
    scrollInset: inset + contractInset + (isSdui(scenario.technology) ? 0 : footerOverlap),
    contentFooterGap,
    footerBottom,
    footerOuterGap: scenario.version === "to-be" ? footerGap : footerBottom - contentBase,
    containerInset,
    contractInset,
    insetHighlightHeight: containerInset ? inset : contractInset || iosSafeArea || hostInset,
  };
}
