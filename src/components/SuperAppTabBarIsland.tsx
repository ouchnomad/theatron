import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  TabBarIsland,
  TabBarIslandTrailingButton,
  type TabBarIslandItem,
  type TabKey,
} from "@alfalab/core-components-tab-bar-island";
import { ClockLine24Icon } from "@alfalab/icons-glyph-26/ClockLine24Icon";
import { DiamondsLine24Icon } from "@alfalab/icons-glyph-26/DiamondsLine24Icon";
import { HouseLine24Icon } from "@alfalab/icons-glyph-26/HouseLine24Icon";
import { NavigationPaymentLine24Icon } from "@alfalab/icons-glyph-26/NavigationPaymentLine24Icon";
import "./SuperAppTabBarIsland.css";
import { assetUrl } from "../lib/assets";
import { tabBarDockCssVars } from "../lib/tabBarDock";
import { tabBarShrinkCssVars } from "../lib/tabBarShrink";

const FAB_SRC = assetUrl("1645bef3f2c2d9c0.png");

const TAB_ITEMS: TabBarIslandItem[] = [
  { key: "money", label: "Деньги", icon: <HouseLine24Icon /> },
  { key: "payments", label: "Платежи", icon: <NavigationPaymentLine24Icon /> },
  { key: "history", label: "История", icon: <ClockLine24Icon /> },
  { key: "open", label: "Открыть", icon: <DiamondsLine24Icon /> },
];

type Props = {
  visible?: boolean;
  gradient?: boolean;
  shrinkConcept?: boolean;
  dockConcept?: boolean;
  replaceConcept?: boolean;
  collapseProgress?: number;
  tabCount?: number;
  trailingButton?: boolean;
};

export const SuperAppTabBarIsland = forwardRef<HTMLDivElement, Props>(function SuperAppTabBarIsland(
  {
    visible = true,
    gradient = true,
    shrinkConcept = false,
    dockConcept = false,
    replaceConcept = false,
    collapseProgress = 0,
    tabCount = TAB_ITEMS.length,
    trailingButton = true,
  },
  ref,
) {
  const [activeKey, setActiveKey] = useState<TabKey>("money");
  const items = useMemo(
    () => TAB_ITEMS.slice(0, Math.max(0, Math.min(tabCount, TAB_ITEMS.length))),
    [tabCount],
  );

  useEffect(() => {
    if (items.length === 0) return;
    if (!items.some((item) => item.key === activeKey)) {
      setActiveKey(items[0].key);
    }
  }, [items, activeKey]);

  const chrome = { tabCount: items.length, hasTrailing: trailingButton };
  const dockVars = tabBarDockCssVars(chrome);
  const shrinkVars = shrinkConcept ? tabBarShrinkCssVars(chrome) : {};
  const morphingDock = dockConcept && collapseProgress > 0.02;
  const tabFill = items.length === 2 && trailingButton;

  const prevDockP = useRef(0);
  const [dockLayout, setDockLayout] = useState(false);
  const dockCompact = dockConcept && dockLayout && collapseProgress >= 0.98;
  useLayoutEffect(() => {
    if (!dockConcept) {
      setDockLayout(false);
      prevDockP.current = 0;
      return;
    }
    const p = collapseProgress;
    const expanding = p < prevDockP.current - 0.002;
    prevDockP.current = p;

    if (p >= 0.08) setDockLayout(true);
    if (expanding && p < 0.28) setDockLayout(false);
    else if (p <= 0.01) setDockLayout(false);
  }, [dockConcept, collapseProgress]);

  if (!visible) return null;

  return (
    <div
      ref={ref}
      className={[
        "superapp-tabbar",
        shrinkConcept ? "superapp-tabbar--concept-shrink" : "",
        dockConcept ? "superapp-tabbar--concept-dock" : "",
        replaceConcept ? "superapp-tabbar--concept-replace" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-name="TabBarIsland"
      data-trailing={trailingButton ? "on" : "off"}
      data-tab-fill={tabFill ? "" : undefined}
      data-dock-layout={dockLayout ? "" : undefined}
      data-dock-morph={morphingDock ? "" : undefined}
      data-dock-compact={dockCompact ? "" : undefined}
      data-tab-count={items.length}
      style={
        {
          ...dockVars,
          ...shrinkVars,
          ...(shrinkConcept ? {} : { "--tabbar-collapse": "0" }),
          "--tabbar-dock": dockConcept ? String(collapseProgress) : "0",
        } as CSSProperties
      }
    >
      <TabBarIsland
        className="superapp-tabbar__root"
        items={items}
        activeKey={activeKey}
        onActiveKeyChange={setActiveKey}
        iconAnimation={!shrinkConcept && !morphingDock}
        gradient={gradient}
        trailingAddon={
          trailingButton ? (
            <TabBarIslandTrailingButton className="superapp-tabbar__fab" aria-label="Ассистент">
              <img className="superapp-tabbar__fab-img" src={FAB_SRC} alt="" draggable={false} />
            </TabBarIslandTrailingButton>
          ) : undefined
        }
      />
    </div>
  );
});