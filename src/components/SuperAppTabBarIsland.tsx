import "./StagedTabBar.css";
import type { AnimationSettings } from "../lib/animation";
import {
  forwardRef,
  useEffect,
  useMemo,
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
import { tabBarShrinkCssVars } from "../lib/tabBarShrink";

const FAB_SRC = assetUrl("1645bef3f2c2d9c0.png");

const TAB_ITEMS: TabBarIslandItem[] = [
  { key: "money", label: "Деньги", icon: <HouseLine24Icon /> },
  { key: "payments", label: "Платежи", icon: <NavigationPaymentLine24Icon /> },
  { key: "history", label: "История", icon: <ClockLine24Icon /> },
  { key: "open", label: "Открыть", icon: <DiamondsLine24Icon /> },
];

export type MiniNavigation = {
  active: "money" | "payments";
  select: (tab: "money" | "payments") => void;
};

type Props = {
  miniNavigation?: MiniNavigation;
  visible?: boolean;
  gradient?: boolean;
  collapsed?: boolean;
  staged: boolean;
  tune: AnimationSettings;
  shrinkConcept?: boolean;
  tabCount?: number;
  trailingButton?: boolean;
};

export const SuperAppTabBarIsland = forwardRef<HTMLDivElement, Props>(function SuperAppTabBarIsland(
  {
    miniNavigation, visible = true,
    gradient = true,
    staged, tune, collapsed, shrinkConcept = false,
    tabCount = TAB_ITEMS.length,
    trailingButton = true,
  },
  ref,
) {
  const [activeKey, setActiveKey] = useState<TabKey>("money");
  const items = useMemo(
    () => miniNavigation ? TAB_ITEMS.map((item, index) => ({ ...item, disabled: index > 1 })) : TAB_ITEMS.slice(0, Math.max(0, Math.min(tabCount, TAB_ITEMS.length))),
    [tabCount, miniNavigation],
  );

  useEffect(() => {
    if (items.length === 0) return;
    if (!items.some((item) => item.key === activeKey)) {
      setActiveKey(items[0].key);
    }
  }, [items, activeKey]);

  const chrome = { tabCount: items.length, hasTrailing: trailingButton };
  const shrinkVars = shrinkConcept ? tabBarShrinkCssVars(chrome, tune) : {};

  if (!visible) return null;

  return (
    <div
      ref={ref}
      className={[
        "superapp-tabbar",
        staged ? "superapp-tabbar--concept-staged" : "",
        shrinkConcept ? "superapp-tabbar--concept-shrink" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-name="TabBarIsland"
      data-shrink-morph={shrinkConcept || undefined}
      data-trailing={trailingButton ? "on" : "off"}
      data-tab-count={items.length}
      style={
        {
          ...shrinkVars,
          ...(staged && {
            "--dock-row-h": tune.compactTab + "px",
            "--dock-gap": tune.gap + "px",
            "--dock-compact-tab": tune.compactTab + "px",
            "--dock-icon-inset-compact": (tune.compactTab - 24) / 2 + "px",
          }),
          "--tabbar-collapse": collapsed ? "1" : "0",
        } as CSSProperties
      }
    >
      <TabBarIsland
        className="superapp-tabbar__root"
        items={items}
        activeKey={miniNavigation?.active ?? activeKey}
        onActiveKeyChange={key => {
          if (!miniNavigation) setActiveKey(key);
          else if (key === "money" || key === "payments") miniNavigation.select(key);
        }}
        iconAnimation={!shrinkConcept && !staged}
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
