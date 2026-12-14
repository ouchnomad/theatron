import type { CSSProperties, ReactNode } from "react";
import "./MobileFrame.css";

const FRAME_WIDTH = 393;
const FRAME_HEIGHT = 852;

type Props = {
  children: ReactNode;
};

export function MobileFrame({ children }: Props) {
  return (
    <div
      className="mobile-frame"
      style={
        {
          "--frame-w": `${FRAME_WIDTH}px`,
          "--frame-h": `${FRAME_HEIGHT}px`,
        } as CSSProperties
      }
    >
      <div className="mobile-frame__device">
        <div className="mobile-frame__screen">{children}</div>
      </div>
      <p className="mobile-frame__caption">iPhone 15 · {FRAME_WIDTH}×{FRAME_HEIGHT}</p>
    </div>
  );
}