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
import { getTabSlotWidth } from "../sandboxes/shared/tabBarLayout";

const FAB_SRC = assetUrl("1645bef3f2c2d9c0.png");

const TAB_ITEMS: TabBarIslandItem[] = [
  { key: "money", label: "Деньги", icon: <HouseLine24Icon /> },
  { key: "payments", label: "Платежи", icon: <NavigationPaymentLine24Icon /> },
  { key: "history", label: "История", icon: <ClockLine24Icon /> },
  { key: "open", label: "Открыть", icon: <DiamondsLine24Icon /> },
];

export type SuperAppTabBarIslandProps = {
  visible?: boolean;
  gradient?: boolean;
  tabCount?: number;
  trailingButton?: boolean;
  className?: string;
  style?: CSSProperties;
  iconAnimation?: boolean;
  tabFill?: boolean;
  dataAttrs?: Record<string, string | undefined>;
};

export const SuperAppTabBarIsland = forwardRef<HTMLDivElement, SuperAppTabBarIslandProps>(
  function SuperAppTabBarIsland(
    {
      visible = true,
      gradient = true,
      tabCount = TAB_ITEMS.length,
      trailingButton = true,
      className,
      style,
      iconAnimation = true,
      tabFill,
      dataAttrs,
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

    const fill = tabFill ?? (items.length === 2 && trailingButton);

    if (!visible) return null;

    return (
      <div
        ref={ref}
        className={["superapp-tabbar", className].filter(Boolean).join(" ")}
        data-name="TabBarIsland"
        data-trailing={trailingButton ? "on" : "off"}
        data-tab-fill={fill ? "" : undefined}
        data-tab-count={items.length}
        style={
          {
            "--tabbar-slot-width": getTabSlotWidth(items.length),
            ...style,
          } as CSSProperties
        }
        {...dataAttrs}
      >
        <TabBarIsland
          className="superapp-tabbar__root"
          items={items}
          activeKey={activeKey}
          onActiveKeyChange={setActiveKey}
          iconAnimation={iconAnimation}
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
  },
);
