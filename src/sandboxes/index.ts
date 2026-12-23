import type { TabBarDockTune } from "./dock/params";
import { dockMotion } from "./dock/params";
import type { TabBarReplaceTune } from "./replace/params";
import { replaceMotion } from "./replace/params";
import type { TabBarStagedTune } from "./staged/params";
import { stagedMotion } from "./staged/params";
import { SHRINK_MOTION } from "./shrink/motion";
import "./shrink/screen.css";
import "./dock/screen.css";
import "./replace/screen.css";
import "./staged/screen.css";

export type ScrollSandboxId = "shrink" | "dock" | "replace" | "staged";

export type ScrollSandboxMotion = {
  lerp: number;
  expandLerp: number;
  cssDrive: boolean;
};

export type ScrollSandbox = {
  id: ScrollSandboxId;
  screenAttr: "shrink" | "dock" | "replace" | "staged";
  motion: ScrollSandboxMotion;
  footerMorph: "dock" | "replace" | "staged" | null;
};

export function resolveScrollSandbox({
  shrink,
  dock,
  replace,
  staged,
  dockTune,
  replaceTune,
  stagedTune,
}: {
  shrink: boolean;
  dock: boolean;
  replace: boolean;
  staged: boolean;
  dockTune: TabBarDockTune;
  replaceTune: TabBarReplaceTune;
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
      motion: SHRINK_MOTION,
      footerMorph: null,
    };
  }
  return null;
}

export { ShrinkTabBar } from "./shrink/TabBar";
export { DockTabBar } from "./dock/TabBar";
export { ReplaceTabBar } from "./replace/TabBar";
export { StagedTabBar } from "./staged/TabBar";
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
  DEFAULT_STAGED_TUNE,
  STAGED_BTN_H_COMPACT,
  type TabBarStagedTune,
} from "./staged/params";
export type { ReplaceFooterButtonLabelMode } from "./replace/ButtonLabel";
