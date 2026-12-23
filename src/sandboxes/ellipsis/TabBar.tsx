import { forwardRef, type CSSProperties } from "react";
import {
  SuperAppTabBarIsland,
  type SuperAppTabBarIslandProps,
} from "../../components/SuperAppTabBarIsland";
import "./tabbar.css";

type Props = Omit<SuperAppTabBarIslandProps, "className" | "style" | "iconAnimation" | "dataAttrs">;

export const EllipsisTabBar = forwardRef<HTMLDivElement, Props>(function EllipsisTabBar(props, ref) {
  return (
    <SuperAppTabBarIsland
      {...props}
      ref={ref}
      className="superapp-tabbar--concept-ellipsis"
      style={{ "--tabbar-collapse": "0" } as CSSProperties}
    />
  );
});
