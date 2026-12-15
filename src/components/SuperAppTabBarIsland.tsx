import { useMemo, useState, type CSSProperties } from "react";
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

const FAB_SRC = assetUrl("1645bef3f2c2d9c0.png");

const TAB_ITEMS: TabBarIslandItem[] = [
  {
    key: "money",
    label: "Деньги",
    icon: <HouseLine24Icon />,
  },
  {
    key: "payments",
    label: "Платежи",
    icon: <NavigationPaymentLine24Icon />,
  },
  {
    key: "history",
    label: "История",
    icon: <ClockLine24Icon />,
  },
  {
    key: "open",
    label: "Открыть",
    icon: <DiamondsLine24Icon />,
  },
];

type Props = {
  visible?: boolean;
  gradient?: boolean;
  /** Концепт включён в Theatron */
  shrinkConcept?: boolean;
  /** Прогресс сжатия 0…1 — один тайминг на весь морф */
  collapseProgress?: number;
};

export function SuperAppTabBarIsland({
  visible = true,
  gradient = true,
  shrinkConcept = false,
  collapseProgress = 0,
}: Props) {
  const [activeKey, setActiveKey] = useState<TabKey>("money");
  const items = useMemo(() => TAB_ITEMS, []);

  if (!visible) return null;

  return (
    <div
      className={[
        "superapp-tabbar",
        shrinkConcept ? "superapp-tabbar--concept-shrink" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-name="TabBarIsland"
      style={{ "--tabbar-collapse": String(collapseProgress) } as CSSProperties}
    >
      <TabBarIsland
        className="superapp-tabbar__root"
        items={items}
        activeKey={activeKey}
        onActiveKeyChange={setActiveKey}
        iconAnimation
        gradient={gradient}
        trailingAddon={
          <TabBarIslandTrailingButton
            className="superapp-tabbar__fab"
            aria-label="Ассистент"
          >
            <img
              className="superapp-tabbar__fab-img"
              src={FAB_SRC}
              alt=""
              draggable={false}
            />
          </TabBarIslandTrailingButton>
        }
      />
    </div>
  );
}