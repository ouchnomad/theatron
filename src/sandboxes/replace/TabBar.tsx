import { forwardRef, type CSSProperties } from "react";
import {
  SuperAppTabBarIsland,
  type SuperAppTabBarIslandProps,
} from "../../components/SuperAppTabBarIsland";
import "./tabbar.css";

type Props = Omit<SuperAppTabBarIslandProps, "className" | "style" | "iconAnimation" | "dataAttrs">;

export const ReplaceTabBar = forwardRef<HTMLDivElement, Props>(function ReplaceTabBar(props, ref) {
  return (
    <SuperAppTabBarIsland
      {...props}
      ref={ref}
      className="superapp-tabbar--concept-replace"
      style={{ "--tabbar-collapse": "0" } as CSSProperties}
    />
  );
});
