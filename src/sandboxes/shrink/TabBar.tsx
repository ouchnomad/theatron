import { forwardRef, type CSSProperties } from "react";
import {
  SuperAppTabBarIsland,
  type SuperAppTabBarIslandProps,
} from "../../components/SuperAppTabBarIsland";
import { DEFAULT_SHRINK_TUNE, tabBarShrinkCssVars, type TabBarShrinkTune } from "./params";
import "./tabbar.css";

type Props = Omit<SuperAppTabBarIslandProps, "className" | "style" | "iconAnimation" | "dataAttrs"> & {
  tune?: TabBarShrinkTune;
};

export const ShrinkTabBar = forwardRef<HTMLDivElement, Props>(function ShrinkTabBar(
  { tabCount = 4, trailingButton = true, tune = DEFAULT_SHRINK_TUNE, ...props },
  ref,
) {
  const items = Math.max(0, Math.min(tabCount, 4));
  return (
    <SuperAppTabBarIsland
      {...props}
      ref={ref}
      tabCount={tabCount}
      trailingButton={trailingButton}
      className="superapp-tabbar--concept-shrink"
      iconAnimation={false}
      style={
        tabBarShrinkCssVars({ tabCount: items, hasTrailing: trailingButton }, tune) as CSSProperties
      }
    />
  );
});
