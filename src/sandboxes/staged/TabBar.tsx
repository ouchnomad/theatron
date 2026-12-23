import {
  forwardRef,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MutableRefObject,
  type Ref,
} from "react";
import {
  SuperAppTabBarIsland,
  type SuperAppTabBarIslandProps,
} from "../../components/SuperAppTabBarIsland";
import { TAB_BAR_GAP } from "../shared/tabBarLayout";
import { DEFAULT_STAGED_TUNE, tabBarStagedCssVars, type TabBarStagedTune } from "./params";
import "./tabbar.css";

type Props = Omit<SuperAppTabBarIslandProps, "className" | "style" | "iconAnimation" | "dataAttrs"> & {
  tune?: TabBarStagedTune;
};

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

function expandedTabWidth(root: HTMLElement, tabCount: number, gap: number) {
  const bar = root.querySelector<HTMLElement>(".superapp-tabbar__root") ?? root;
  const fab = root.querySelector<HTMLElement>(".superapp-tabbar__fab");
  const style = getComputedStyle(bar);
  const inner =
    bar.getBoundingClientRect().width -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight);
  const fabWidth = fab ? fab.getBoundingClientRect().width + gap : 0;
  const listWidth = Math.max(0, inner - fabWidth);
  const n = Math.max(tabCount, 1);
  const gapShare = (Math.abs(TAB_BAR_GAP) * (n - 1)) / n;
  return listWidth / n + gapShare;
}

export const StagedTabBar = forwardRef<HTMLDivElement, Props>(function StagedTabBar(
  { tabCount = 4, trailingButton = true, tune = DEFAULT_STAGED_TUNE, ...props },
  ref,
) {
  const items = Math.max(0, Math.min(tabCount, 4));
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const sync = () => {
      if (items <= 0) return;
      const width = expandedTabWidth(el, items, tune.gap);
      if (width < 8) return;
      el.style.setProperty("--dock-expanded-tab", `${Math.round(width * 100) / 100}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items, trailingButton, tune.gap]);

  return (
    <SuperAppTabBarIsland
      {...props}
      ref={mergeRefs(ref, rootRef)}
      tabCount={tabCount}
      trailingButton={trailingButton}
      className="superapp-tabbar--concept-staged"
      iconAnimation={false}
      dataAttrs={{ "data-dock-sized": "" }}
      style={
        tabBarStagedCssVars({ tabCount: items, hasTrailing: trailingButton }, tune) as CSSProperties
      }
    />
  );
});
