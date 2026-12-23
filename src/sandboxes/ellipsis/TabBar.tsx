import {
  forwardRef,
  useEffect,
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
import {
  DEFAULT_ELLIPSIS_TUNE,
  ELLIPSIS_FAB_EXPANDED,
  tabBarEllipsisCssVars,
  type TabBarEllipsisTune,
} from "./params";
import "./tabbar.css";

type Props = Omit<SuperAppTabBarIslandProps, "className" | "style" | "iconAnimation" | "dataAttrs"> & {
  tune?: TabBarEllipsisTune;
  /** Тап по компактному островку (без футера) — развернуть */
  onCompactExpand?: () => void;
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

function expandedTabWidth(root: HTMLElement, tabCount: number, gap: number, hasTrailing: boolean) {
  const bar = root.querySelector<HTMLElement>(".superapp-tabbar__root") ?? root;
  const style = getComputedStyle(bar);
  const inner =
    bar.getBoundingClientRect().width -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight);
  /* Фиксируем развёрнутый FAB: при морфе он уходит в 0 и ломал бы расчёт слота */
  const fabWidth = hasTrailing ? ELLIPSIS_FAB_EXPANDED + gap : 0;
  const listWidth = Math.max(0, inner - fabWidth);
  const n = Math.max(tabCount, 1);
  const gapShare = (Math.abs(TAB_BAR_GAP) * (n - 1)) / n;
  return listWidth / n + gapShare;
}

export const EllipsisTabBar = forwardRef<HTMLDivElement, Props>(function EllipsisTabBar(
  {
    tabCount = 4,
    trailingButton = true,
    tune = DEFAULT_ELLIPSIS_TUNE,
    onCompactExpand,
    ...props
  },
  ref,
) {
  const items = Math.max(0, Math.min(tabCount, 4));
  const rootRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef(onCompactExpand);
  expandRef.current = onCompactExpand;

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const sync = () => {
      if (items <= 0) return;
      const width = expandedTabWidth(el, items, tune.gap, trailingButton);
      if (width < 8) return;
      el.style.setProperty("--dock-expanded-tab", `${Math.round(width * 100) / 100}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items, trailingButton, tune.gap]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !onCompactExpand) return;

    const onPointerUp = (event: PointerEvent) => {
      const collapse = parseFloat(
        getComputedStyle(el).getPropertyValue("--tabbar-collapse").trim(),
      );
      if (!(collapse > 0.85)) return;
      event.preventDefault();
      event.stopPropagation();
      expandRef.current?.();
    };

    el.addEventListener("pointerup", onPointerUp);
    return () => el.removeEventListener("pointerup", onPointerUp);
  }, [onCompactExpand]);

  return (
    <SuperAppTabBarIsland
      {...props}
      ref={mergeRefs(ref, rootRef)}
      tabCount={tabCount}
      trailingButton={trailingButton}
      className="superapp-tabbar--concept-ellipsis"
      iconAnimation={false}
      dataAttrs={{
        "data-dock-sized": "",
        ...(onCompactExpand ? { "data-compact-tap": "" } : {}),
      }}
      style={
        tabBarEllipsisCssVars({ tabCount: items, hasTrailing: trailingButton }, tune) as CSSProperties
      }
    />
  );
});
