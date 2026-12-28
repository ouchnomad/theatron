import type { AnimationSettings } from "../lib/animation";
import type { Scenario } from "../lib/scenario";
import { StatusBar } from "../components/StatusBar";
import type { InsetMetrics } from "../components/InsetLegend";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BrowserChromeChrome } from "../components/BrowserChromeChrome";
import { BrowserChromeSafari } from "../components/BrowserChromeSafari";
import { StickyFooter, type StickyFooterProps } from "../components/StickyFooter";
import { SuperAppTabBarIsland, type MiniNavigation } from "../components/SuperAppTabBarIsland";
import { useSuperAppScrollLayout } from "../hooks/useSuperAppScrollLayout";
import { useTabBarScrollCollapse } from "../hooks/useTabBarScrollCollapse";
import {
  getContentLayout,
  getPlatformGeometry,
  type PreviewScenario,
} from "./insetLayout";
import { HostUiTopbar } from "./SuperAppScreen";
import "./MobileScreen.css";

export type BrowserChromeKind = "none" | "safari" | "chrome";

export type SheetMode = "auto" | "fullsize" | "minimized";

type Props = {
  main: boolean;
  sheetMode: SheetMode;
  theme: "light" | "dark";
  headerColor: string;
  bodyColor: string;
  onMetrics?: (metrics: InsetMetrics) => void;
  children: ReactNode;
  screenLabel: string;
  startAtEnd: boolean;
  scenario: PreviewScenario;
  miniNavigation?: MiniNavigation;
  tabbarVisible: boolean;
  tabbarGradient: boolean;
  motion: AnimationSettings;
  scrollMode: Scenario["scrollMode"];
  separateTrail: boolean;
  unifiedFooter: boolean;
  tabbarTabCount: number;
  tabbarTrailingButton: boolean;
  footer: StickyFooterProps | null;
  footerGap: number;
  browserChrome: BrowserChromeKind;
  browserLayout: "top" | "bottom" | "compact";
  contractOverride?: number;
  defaultContentGap: number;
  contentGapOverride?: number;
  contentSideGap: number;
  homeIndicator: {
    visible: boolean;
    height: number;
  };
};

export function MobileScreen({
  main, sheetMode, theme, headerColor, bodyColor,
  onMetrics,
  children,
  screenLabel,
  startAtEnd,
  scenario,
  miniNavigation, tabbarVisible,
  tabbarGradient,
  scrollMode, motion, separateTrail, unifiedFooter,
  tabbarTabCount,
  tabbarTrailingButton,
  footer,
  footerGap,
  browserChrome,
  browserLayout,
  contractOverride,
  defaultContentGap,
  contentGapOverride,
  contentSideGap,
  homeIndicator,
}: Props) {
  const { system } = scenario;
  const [autoFull, setAutoFull] = useState(false);
  const fullscreen = sheetMode === "fullsize" || (sheetMode === "auto" && !main && autoFull);
  const { visible: homeVisible, height: homeHeight } = homeIndicator;
  const footerVisible = footer !== null;
  const bottomPadding = footer?.bottomPadding ?? defaultContentGap;
  const screenRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const tabbarRef = useRef<HTMLDivElement>(null);
  const tabbarMorphRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const initializedScroll = useRef(false);
  useSuperAppScrollLayout(viewportRef);
  const { collapsed: scrolling, restore } = useTabBarScrollCollapse(scrollMode !== "none", viewportRef, motion);
  const locked = scrollMode !== "none" && motion.locked;
  const [seeking, setSeeking] = useState(false);
  const collapsed = locked ? seeking : scrolling;
  const duration = collapsed ? motion.collapseMs : motion.expandMs;
  const compactHeight = footer ? Math.max(motion.buttonHeight, footer.foldSecondary ? motion.moreSize : 0) : 56;
  const sideOffset = Math.max(0, (compactHeight + 8 - motion.compactTab) / 2);

  const shrink = scrollMode === "shrink";
  const staged = scrollMode === "staged";
  const compact = collapsed && !shrink && (!staged || footerVisible);
  const dock = compact && scrollMode === "minimize";
  const left = dock && tabbarTabCount > 0 && !footer?.foldSecondary;
  const right = dock && tabbarTrailingButton && (separateTrail || !tabbarTabCount);
  const hasButtons = footer?.content.some(part => part === "primary" || part === "secondary");

  // Core centers short tab lists. Measure in layout pixels, independent of preview zoom.
  useLayoutEffect(() => {
    const bar = tabbarMorphRef.current;
    if (!bar || scrollMode !== "minimize" && !staged) return;
    const list = bar.querySelector<HTMLElement>('[role="tablist"]');
    const fab = bar.querySelector<HTMLElement>(".superapp-tabbar__fab");
    const measure = () => {
      if (list) bar.style.setProperty("--list-x", list.offsetLeft + "px");
      if (fab) bar.style.setProperty("--fab-x", fab.offsetLeft + "px");
      if (staged && tabbarTabCount) {
        const available = bar.offsetWidth - 24 - (fab ? 62 + motion.gap : 0);
        bar.style.setProperty("--dock-expanded-tab", (available + 12 * (tabbarTabCount - 1)) / tabbarTabCount + "px");
      }
      bar.style.setProperty("--bar-width", bar.offsetWidth + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    if (list && !staged) observer.observe(list);
    return () => observer.disconnect();
  }, [scrollMode, tabbarTabCount, tabbarTrailingButton, staged, motion.gap]);

  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;
    const frame = screen.closest<HTMLElement>(".mobile-frame__device");

    const scrollTarget = viewportRef.current?.querySelector<HTMLElement>(
      ".mobile-screen__scroll-target",
    );
    const browserOverlay = screen.querySelector<HTMLElement>(".browser-chrome:not(.browser-chrome--top)");
    const upperPanel = screen.querySelector<HTMLElement>(".browser-chrome--top");
    const tabbar = tabbarRef.current;
    const footerOverlay = footerRef.current;

    let contentEndGap = defaultContentGap;
    const paddingLayer = screen.querySelector<HTMLElement>(".mobile-screen__padding-highlight");
    let fullPadding = false;
    let clearance = 0;
    const updateEndHighlight = () => {
      if (!scrollTarget) return;
      const remaining = scrollTarget.scrollHeight - scrollTarget.clientHeight - scrollTarget.scrollTop;
      if (fullPadding && paddingLayer) {
        const height = Math.max(0, Math.min(scrollTarget.clientHeight, contentEndGap + clearance - Math.max(0, remaining)));
        paddingLayer.style.height = `${height}px`;
        paddingLayer.style.opacity = String(Math.min(1, height / 16));
        return;
      }
      const visible = Math.max(0, Math.min(contentEndGap, contentEndGap + clearance - remaining));
      scrollTarget.style.setProperty("--visible-end-gap", `${visible}px`);
      scrollTarget.style.setProperty("--end-gap-opacity", String(visible / Math.max(1, contentEndGap + Math.min(0, clearance))));
    };

    const sync = () => {
      const maxScrollTop = scrollTarget ? scrollTarget.scrollHeight - scrollTarget.clientHeight : 0;
      const atEnd = scrollTarget && maxScrollTop > 0 && maxScrollTop - scrollTarget.scrollTop < 2;
      const topHeight = upperPanel?.offsetHeight ?? 0;
      const browserHeight = browserOverlay?.offsetHeight ?? 0;
      const geometry = getPlatformGeometry(scenario, homeHeight, browserHeight);

      screen.style.setProperty("--home-area-height", `${homeHeight}px`);
      screen.style.setProperty("--tabbar-bottom", `${geometry.tabbarBottom}px`);
      screen.style.setProperty("--tabbar-base-padding-bottom", `${geometry.tabbarPadding}px`);

      const footerHeight = footerOverlay?.offsetHeight ?? 0;
      const tabbarHeight = compact ? 0 : tabbar?.offsetHeight ?? 0;
      const restBottom = geometry.tabbarBottom + geometry.tabbarPadding;
      const layout = getContentLayout(scenario, geometry, {
        contractOverride,
        bottomPadding,
        homeHeight,
        tabbarHeight,
        footerHeight,
        footerGap: compact ? 0 : footerGap,
        ...(compact ? { compactBottom: restBottom + (dock && !footerVisible ? motion.compactTab + sideOffset : 0) } : {}),
      });
      screen.style.setProperty("--content-scroll-clip", `${layout.scrollClip}px`);
      frame?.toggleAttribute("data-auto-inset", layout.autoInsetBoundary > 0);
      frame?.style.setProperty("--auto-inset", `${layout.autoInsetBoundary}px`);
      screen.style.setProperty("--content-scroll-inset", `${layout.scrollInset}px`);
      screen.style.setProperty("--footer-bottom", `${layout.footerBottom}px`);
      screen.style.setProperty("--footer-outer-gap", `${layout.footerOuterGap}px`);
      contentEndGap = contentGapOverride ?? defaultContentGap + layout.contentReserve;
      screen.style.setProperty("--content-end-gap", `${contentEndGap}px`);
      screen.style.setProperty("--content-side-gap", `${contentSideGap}px`);
      screen.style.setProperty("--inset-highlight-bottom", `${geometry.sheetBottom}px`);
      screen.style.setProperty("--inset-highlight-height", `${layout.insetHighlightHeight}px`);
      screen.dataset.insetKind = layout.insetKind;
      screen.toggleAttribute("data-container-inset", layout.containerInset);
      screen.toggleAttribute("data-contract-inset", layout.contractInset > 0);

      onMetrics?.({ layout, homeHeight, browserHeight, topHeight, tabbarHeight, footerHeight, geometry });
      const coveredHeight = Math.max(
        homeHeight,
        geometry.sheetBottom + layout.insetHighlightHeight,
        footerOverlay ? layout.footerBottom + footerHeight : 0,
      );
      clearance = layout.scrollClip + layout.scrollInset - coveredHeight;
      fullPadding = layout.contentReserve > 0;
      screen.toggleAttribute("data-full-padding", fullPadding);
      if (fullPadding) clearance = layout.scrollInset;
      if (atEnd) scrollTarget.scrollTop = scrollTarget.scrollHeight;
      updateEndHighlight();
    };


    sync();
    if (startAtEnd && scrollTarget && !initializedScroll.current) {
      scrollTarget.scrollTop = scrollTarget.scrollHeight;
      initializedScroll.current = true;
      updateEndHighlight();
    }
    scrollTarget?.addEventListener("scroll", updateEndHighlight);
    const observer = new ResizeObserver(sync);
    if (upperPanel) observer.observe(upperPanel);
    if (browserOverlay) observer.observe(browserOverlay);
    if (tabbar) observer.observe(tabbar);
    if (footerOverlay) observer.observe(footerOverlay);
    return () => {

      observer.disconnect();
      frame?.removeAttribute("data-auto-inset");
      frame?.style.removeProperty("--auto-inset");
      scrollTarget?.removeEventListener("scroll", updateEndHighlight);
    };
  }, [
    onMetrics,
    contractOverride,
    bottomPadding,
    browserChrome,
    browserLayout,
    defaultContentGap, contentGapOverride,
    contentSideGap,
    footerGap,
    footerVisible,
    homeHeight,
    scenario,
    startAtEnd,
    compact, dock, tabbarVisible, sideOffset, motion.compactTab,
  ]);

  useLayoutEffect(() => {
    const body = viewportRef.current?.querySelector<HTMLElement>(".mobile-screen__scroll-target");
    if (!body) return;
    // Safari при отскоке возвращает отрицательный scrollTop, а при масштабировании
    // верхняя граница может оказаться на доле пикселя от нуля.
    const top = () => body.scrollTop <= 1 ? 0 : body.scrollTop;
    // После возврата к началу остаток инерции того же свайпа не должен
    // повторно раскрывать шторку. Следующий жест снимает блокировку.
    let touchDirection = 0;
    const resetDirection = () => { touchDirection = 0; };
    let previous = top();
    let previousLimit = body.scrollHeight - body.clientHeight;
    // Изменение высоты шторки и доскролл после пересчёта футера не являются жестами.
    const resize = new ResizeObserver(() => {
      const limit = body.scrollHeight - body.clientHeight;
      if (top() > 0 && previousLimit - previous < 1 && previousLimit > 0) body.scrollTop = limit;
      if (previous > 0 && !top() && !main && sheetMode === "auto") setAutoFull(false);
      previous = top();
      previousLimit = limit;
    });
    resize.observe(body);
    const onScroll = () => {
      const current = top();
      const limit = body.scrollHeight - body.clientHeight;
      if (touchDirection <= 0 && current > previous && limit - current < previousLimit - previous) setAutoFull(true);
      else if (!current) setAutoFull(false);
      previous = current;
      previousLimit = limit;
    };
    const onWheel = (event: WheelEvent) => {
      resetDirection();
      if (event.deltaY > 0) setAutoFull(true);
      if (event.deltaY < 0 && !top()) setAutoFull(false);
    };
    // У верхней границы свайп вниз может не вызвать scroll вообще.
    let startY: number | undefined;
    const onTouchStart = (event: TouchEvent) => {
      resetDirection();
      startY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (startY === undefined || event.touches.length !== 1) return;
      const delta = event.touches[0].clientY - startY;
      if (Math.abs(delta) < 4) return;
      startY = event.touches[0].clientY;
      touchDirection = Math.sign(delta);
      if (!top() && delta > 0) setAutoFull(false);
    };
    if (!main && sheetMode === "auto") {
      body.addEventListener("pointerdown", resetDirection);
      body.addEventListener("keydown", resetDirection);
      body.addEventListener("touchstart", onTouchStart, { passive: true });
      body.addEventListener("touchmove", onTouchMove, { passive: true });
      body.addEventListener("scroll", onScroll);
      body.addEventListener("wheel", onWheel, { passive: true });
    }
    return () => {
      resize.disconnect();
      body.removeEventListener("scroll", onScroll);
      body.removeEventListener("wheel", onWheel);
      body.removeEventListener("pointerdown", resetDirection);
      body.removeEventListener("keydown", resetDirection);
      body.removeEventListener("touchstart", onTouchStart);
      body.removeEventListener("touchmove", onTouchMove);
    };
  }, [main, sheetMode]);

  // Seek the real CSS transitions, including the staggered opacity and stack tracks.
  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!locked || !screen) {
      setSeeking(false);
      return;
    }
    const tracks = () => Array.from(screen.querySelectorAll<HTMLElement>(
      ".mobile-screen__footer, .mobile-screen__tabbar, .mobile-screen__shortcuts",
    )).flatMap(el => el.getAnimations({ subtree: true })).filter(a => a instanceof CSSTransition);
    if (!seeking) {
      tracks().forEach(a => a.finish());
      setSeeking(true);
      return;
    }
    const animations = tracks();
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = duration * motion.progress / 100;
    }
    return () => animations.forEach(a => {
      if (a.playState === "paused") a.play();
    });
  }, [locked, seeking, duration, motion, scrollMode]);

  const showHomeIndicator = homeVisible && homeHeight >= (system === "ios" ? 5 : 4);

  return (
    <div
      ref={screenRef}
      data-theme={theme}
      data-header-color={headerColor}
      data-body-color={bodyColor}
      data-main={main}
      data-auto-sheet={!main && sheetMode === "auto"}
      data-fullscreen={fullscreen}
      className={["mobile-screen", "mobile-screen--figma"].join(" ")}
      style={{
        "--duration": duration + "ms",
        "--slot-size": motion.compactTab + "px",
        "--slot-scale": motion.compactTab / 62,
        "--slot-offset": sideOffset + "px",
        "--slot-gap": motion.gap + "px",
        "--hide-scale": 1 - motion.tabbarScale / 100,
        "--hide-extra": motion.hideExtra + "px",
        "--exit-extra": motion.exitExtra + "px",
        "--button-h": (compact ? motion.buttonHeight : 56) + "px",
        "--more-size": motion.moreSize + "px",
        "--row-h": compactHeight + "px",
      } as CSSProperties}
      data-mode={scrollMode}
      data-compact={compact || undefined}
      data-left={left || undefined}
      data-right={right || undefined}
      data-unified={(left || right) && footer && unifiedFooter || undefined}
      data-meta-only={dock && !hasButtons || undefined}
    >
      <StatusBar system={system} />
      {browserChrome === "safari" && <BrowserChromeSafari layout={browserLayout} />}
      {browserChrome === "chrome" && <BrowserChromeChrome top={browserLayout === "top"} android={system === "android"} />}
      <div className="mobile-screen__topbar" inert={fullscreen}>
        <HostUiTopbar className="flex items-start justify-between px-[20px] pt-[16px] pb-[20px] w-full" />
      </div>
      <div
        ref={viewportRef}
        className="mobile-screen__viewport"
        role="region"
        aria-label={`Экран «${screenLabel}»`}
      >
        {children}
      </div>
      <div className="mobile-screen__padding-highlight" aria-hidden="true" />
      <div className="mobile-screen__inset-highlight" aria-hidden="true" />
      {footer && (
        <div ref={footerRef} className="mobile-screen__footer">
          <StickyFooter {...footer} compact={compact} restore={restore} />
        </div>
      )}
      {scrollMode === "minimize" && <div className="mobile-screen__shortcuts" inert={!dock}>
        {tabbarTabCount > 0 && !footer?.foldSecondary && <button className="shortcut-tabs" aria-label="Развернуть таббар" onClick={restore}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            {[4,14].flatMap(x => [4,14].map(y => <rect key={x+y*24} x={x} y={y} width="6" height="6" rx="1.5" />))}
          </svg>
        </button>}
        {tabbarTrailingButton && (separateTrail || !tabbarTabCount) &&
          <button className="shortcut-trail" aria-label="Ассистент" onClick={restore} />}
      </div>}
      <div ref={tabbarRef} className="mobile-screen__tabbar" hidden={!tabbarVisible} inert={compact}>
        <SuperAppTabBarIsland
          miniNavigation={miniNavigation}
          ref={tabbarMorphRef}
          visible={tabbarVisible}
          gradient={tabbarGradient}
          staged={staged}
          tune={motion}
          shrinkConcept={shrink}
          collapsed={(staged || shrink) && collapsed}
          tabCount={tabbarTabCount}
          trailingButton={tabbarTrailingButton}
        />
      </div>
      {homeHeight > 0 && (
        <div className="mobile-screen__home-highlight" aria-hidden="true" />
      )}
      <div
        className="mobile-screen__home-area"
        data-system={system}
        aria-hidden="true"
      >
        {showHomeIndicator && <span className="mobile-screen__home-indicator" />}
      </div>
    </div>
  );
}
