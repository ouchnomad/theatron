import { Underlay as TabBarUnderlay } from "@alfalab/core-components-tab-bar-island/esm/components/underlay";
import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from "react";
import type { BuildVersion } from "../screens/insetLayout";
import "./StickyFooter.css";
import { assetUrl } from "../lib/assets";
import {
  ReplaceFooterButtonLabel,
  type ReplaceFooterButtonLabelMode,
} from "../sandboxes/replace/ButtonLabel";
import "../sandboxes/dock/footer.css";
import "../sandboxes/replace/footer.css";
import "../sandboxes/staged/footer.css";

export type { ReplaceFooterButtonLabelMode };

const DIAMONDS = assetUrl("footer-diamonds.svg");
export const DEFAULT_SUBTITLE =
  "Нажимая «Оплатить», вы соглашаетесь с условиями полиса-оферты";

const ACTIONS = [
  { id: "edit", label: "Редактировать" },
  { id: "delete", label: "Удалить подписку" },
] as const;

export type StickyFooterPart = "primary" | "secondary" | "subtitle" | "actions";
export type StickyFooterBackground = "solid" | "glass" | "white" | "screen" | "transparent";

export type StickyFooterMorph = "dock" | "replace" | "staged";

export type StickyFooterProps = {
  content: readonly StickyFooterPart[];
  background: StickyFooterBackground;
  version: BuildVersion;
  topGap: number;
  bottomPadding: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  subtitleText?: string;
  morph?: StickyFooterMorph | null;
  replaceLabelMode?: ReplaceFooterButtonLabelMode;
  replaceButtonCompactHeight?: number;
  collapseProgress?: number;
};

export function StickyFooter({
  content,
  background,
  version,
  topGap,
  bottomPadding,
  primaryLabel = "Label",
  secondaryLabel = "Label",
  subtitleText = DEFAULT_SUBTITLE,
  morph = null,
  replaceLabelMode = "fade",
  replaceButtonCompactHeight = 48,
  collapseProgress = 0,
}: StickyFooterProps) {
  const primary = content.includes("primary");
  const secondary = content.includes("secondary");
  const subtitle = content.includes("subtitle");
  const actions = content.includes("actions");
  const meta = subtitle || actions;
  const toBe = version === "to-be";
  const dock = toBe && morph === "dock";
  const replace = toBe && morph === "replace";
  const staged = toBe && morph === "staged";
  const conceptFooter = dock || replace || staged;
  const islandRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!dock || background !== "glass" || !meta) return;
    const island = islandRef.current;
    const buttons = buttonsRef.current;
    if (!island || !buttons) return;

    const sync = () => {
      const cut = Math.max(0, island.offsetHeight - buttons.offsetTop);
      island.style.setProperty("--dock-glass-cut", `${cut}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(island);
    observer.observe(buttons);
    return () => {
      observer.disconnect();
      island.style.removeProperty("--dock-glass-cut");
    };
  }, [actions, background, dock, meta, primary, secondary, subtitle]);

  const renderLabel = (text: string): ReactNode =>
    replace || staged ? <ReplaceFooterButtonLabel text={text} mode={replaceLabelMode} /> : text;

  const buttons = (
    <>
      {secondary && (
        <button type="button" className="sticky-footer__secondary">
          {renderLabel(secondaryLabel)}
        </button>
      )}
      {primary && (
        <button type="button" className="sticky-footer__primary">
          {renderLabel(primaryLabel)}
        </button>
      )}
    </>
  );

  return (
    <div
      className={[
        "sticky-footer",
        dock ? "sticky-footer--dock" : "",
        replace ? "sticky-footer--replace" : "",
        staged ? "sticky-footer--staged" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-replace-label-mode={replace || staged ? replaceLabelMode : undefined}
      data-name="MULTISTEP_FOOTER_INFO"
      data-version={version}
      style={
        {
          "--footer-top-gap": `${topGap}px`,
          "--footer-bottom-padding": `${bottomPadding}px`,
          ...(replace ? { "--footer-collapse": String(collapseProgress) } : {}),
          ...(replace
            ? {
                "--replace-btn-h-expanded": "56px",
                "--replace-btn-h-compact": `${replaceButtonCompactHeight}px`,
              }
            : {}),
          ...(staged
            ? {
                "--staged-btn-h-expanded": "56px",
                "--staged-btn-h-compact": `${replaceButtonCompactHeight}px`,
              }
            : {}),
        } as CSSProperties
      }
    >
      <div
        ref={islandRef}
        className="sticky-footer__island"
        data-name="Content"
        data-background={background}
        data-meta={dock && meta ? true : undefined}
      >
        {background === "glass" && <TabBarUnderlay className="sticky-footer__glass" />}

        {actions && (
          <div className="sticky-footer__actions" data-name="Actions">
            {ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                className="sticky-footer__action"
              >
                <span className="sticky-footer__action-icon" aria-hidden>
                  <img src={DIAMONDS} alt="" width={24} height={24} />
                </span>
                <span className="sticky-footer__action-label">{action.label}</span>
              </button>
            ))}
          </div>
        )}

        {subtitle && (
          <div className="sticky-footer__subtitle" data-name="Subtitle">
            <p>{subtitleText}</p>
          </div>
        )}

        {(primary || secondary) && (
          <div
            ref={buttonsRef}
            className="sticky-footer__buttons"
            data-pad={subtitle || actions || undefined}
            data-name="Buttons"
          >
            {conceptFooter ? (
              <div
                className="sticky-footer__buttons-shell"
                data-background={background}
                data-dock={dock || undefined}
              >
                {background === "glass" && dock && (
                  <TabBarUnderlay className="sticky-footer__buttons-glass" />
                )}
                {buttons}
              </div>
            ) : (
              buttons
            )}
          </div>
        )}
      </div>
    </div>
  );
}
