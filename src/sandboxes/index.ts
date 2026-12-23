import type { TabBarDockTune } from "./dock/params";
import { dockMotion } from "./dock/params";
import type { TabBarEllipsisTune } from "./ellipsis/params";
import { ellipsisMotion } from "./ellipsis/params";
import type { TabBarReplaceTune } from "./replace/params";
import { replaceMotion } from "./replace/params";
import type { TabBarStagedTune } from "./staged/params";
import { stagedMotion } from "./staged/params";
import type { TabBarShrinkTune } from "./shrink/params";
import { shrinkMotion } from "./shrink/params";
import "./shrink/screen.css";
import "./dock/screen.css";
import "./replace/screen.css";
import "./ellipsis/screen.css";
import "./staged/screen.css";

export type ScrollSandboxId = "shrink" | "dock" | "replace" | "ellipsis" | "staged";

export type ScrollSandboxMotion = {
  lerp: number;
  expandLerp: number;
  cssDrive: boolean;
};

export type ScrollSandbox = {
  id: ScrollSandboxId;
  screenAttr: "shrink" | "dock" | "replace" | "ellipsis" | "staged";
  motion: ScrollSandboxMotion;
  footerMorph: "dock" | "replace" | "ellipsis" | "staged" | null;
};

export function resolveScrollSandbox({
  shrink,
  dock,
  replace,
  ellipsis,
  staged,
  shrinkTune,
  dockTune,
  replaceTune,
  ellipsisTune,
  stagedTune,
}: {
  shrink: boolean;
  dock: boolean;
  replace: boolean;
  ellipsis: boolean;
  staged: boolean;
  shrinkTune: TabBarShrinkTune;
  dockTune: TabBarDockTune;
  replaceTune: TabBarReplaceTune;
  ellipsisTune: TabBarEllipsisTune;
  stagedTune: TabBarStagedTune;
}): ScrollSandbox | null {
  if (staged) {
    return {
      id: "staged",
      screenAttr: "staged",
      motion: stagedMotion(stagedTune),
      footerMorph: "staged",
    };
  }
  if (ellipsis) {
    return {
      id: "ellipsis",
      screenAttr: "ellipsis",
      motion: ellipsisMotion(ellipsisTune),
      footerMorph: "ellipsis",
    };
  }
  if (replace) {
    return {
      id: "replace",
      screenAttr: "replace",
      motion: replaceMotion(replaceTune),
      footerMorph: "replace",
    };
  }
  if (dock) {
    return {
      id: "dock",
      screenAttr: "dock",
      motion: dockMotion(dockTune),
      footerMorph: "dock",
    };
  }
  if (shrink) {
    return {
      id: "shrink",
      screenAttr: "shrink",
      motion: shrinkMotion(shrinkTune),
      footerMorph: null,
    };
  }
  return null;
}

export { ShrinkTabBar } from "./shrink/TabBar";
export { DockTabBar } from "./dock/TabBar";
export { ReplaceTabBar } from "./replace/TabBar";
export { EllipsisTabBar } from "./ellipsis/TabBar";
export { StagedTabBar } from "./staged/TabBar";
export {
  DEFAULT_SHRINK_TUNE,
  type TabBarShrinkTune,
} from "./shrink/params";
export {
  DEFAULT_DOCK_TUNE,
  type TabBarDockTune,
} from "./dock/params";
export {
  DEFAULT_REPLACE_TUNE,
  REPLACE_BTN_H_COMPACT,
  type TabBarReplaceTune,
} from "./replace/params";
export {
  DEFAULT_ELLIPSIS_TUNE,
  ELLIPSIS_BTN_H_COMPACT,
  type TabBarEllipsisTune,
} from "./ellipsis/params";
export {
  DEFAULT_STAGED_TUNE,
  STAGED_BTN_H_COMPACT,
  type TabBarStagedTune,
} from "./staged/params";
export type { ReplaceFooterButtonLabelMode } from "./replace/ButtonLabel";
