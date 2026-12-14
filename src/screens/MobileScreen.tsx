import { useLayoutEffect, useRef } from "react";
import { BrowserChromeChrome } from "../components/BrowserChromeChrome";
import { BrowserChromeSafari } from "../components/BrowserChromeSafari";
import { StickyFooter } from "../components/StickyFooter";
import { SuperAppTabBarIsland } from "../components/SuperAppTabBarIsland";
import type { StickyFooterVariantId } from "../components/stickyFooterVariants";
import { useSuperAppScrollLayout } from "../hooks/useSuperAppScrollLayout";
import { useTabBarScrollCollapse } from "../hooks/useTabBarScrollCollapse";
import { SuperAppScreen } from "./SuperAppScreen";
import "./MobileScreen.css";

export type BrowserChromeKind = "none" | "safari" | "chrome";

type Props = {
  tabbarVisible: boolean;
  tabbarShrinkOnScroll: boolean;
  footerVisible: boolean;
  footerVariantId: StickyFooterVariantId;
  browserChrome: BrowserChromeKind;
};

export function MobileScreen({
  tabbarVisible,
  tabbarShrinkOnScroll,
  footerVisible,
  footerVariantId,
  browserChrome,
}: Props) {
  const screenRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  useSuperAppScrollLayout(viewportRef);
  const collapseProgress = useTabBarScrollCollapse(
    tabbarVisible && tabbarShrinkOnScroll,
    viewportRef
  );

  // Стики (футер + TabBar) сидят ровно над обвесом — высота берётся с живого DOM
  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    const setHeight = (px: number) => {
      screen.style.setProperty("--browser-chrome-h", `${px}px`);
    };

    if (browserChrome === "none") {
      setHeight(0);
      return;
    }

    const overlay = screen.querySelector(".browser-chrome") as HTMLElement | null;
    if (!overlay) {
      setHeight(0);
      return;
    }

    const sync = () => setHeight(overlay.offsetHeight);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(overlay);
    return () => ro.disconnect();
  }, [browserChrome]);

  const chromeEmpty = !footerVisible && !tabbarVisible;

  return (
    <div
      ref={screenRef}
      className={["mobile-screen", "mobile-screen--figma"].join(" ")}
    >
      <p className="mobile-screen__sr-only">
        Главный экран SuperApp «Деньги» из макета Figma
      </p>
      <div
        ref={viewportRef}
        className="mobile-screen__viewport"
        aria-label="Контент экрана — прокрутка колёсиком или перетаскиванием листа «Деньги»"
      >
        <SuperAppScreen />
      </div>
      {!chromeEmpty ? (
        <div
          className={[
            "mobile-screen__chrome",
            tabbarVisible ? "" : "mobile-screen__chrome--no-tabbar",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {footerVisible ? <StickyFooter variantId={footerVariantId} /> : null}
          <SuperAppTabBarIsland
            visible={tabbarVisible}
            shrinkConcept={tabbarShrinkOnScroll}
            collapseProgress={collapseProgress}
          />
        </div>
      ) : null}
      <BrowserChromeSafari visible={browserChrome === "safari"} />
      <BrowserChromeChrome visible={browserChrome === "chrome"} />
    </div>
  );
}