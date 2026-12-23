import { Underlay as TabBarUnderlay } from "@alfalab/core-components-tab-bar-island/esm/components/underlay";
import type { CSSProperties } from "react";
import type { BuildVersion } from "../screens/insetLayout";
import "./StickyFooter.css";
import { assetUrl } from "../lib/assets";

const DIAMONDS = assetUrl("footer-diamonds.svg");
export const DEFAULT_SUBTITLE =
  "Нажимая «Оплатить», вы соглашаетесь с условиями полиса-оферты";

const ACTIONS = [
  { id: "edit", label: "Редактировать" },
  { id: "delete", label: "Удалить подписку" },
] as const;

export type StickyFooterPart = "primary" | "secondary" | "subtitle" | "actions";
export type StickyFooterBackground = "solid" | "glass" | "white" | "screen" | "transparent";

export type StickyFooterProps = {
  content: readonly StickyFooterPart[];
  background: StickyFooterBackground;
  version: BuildVersion;
  topGap: number;
  bottomPadding: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  subtitleText?: string;
  verticalButtons?: boolean;
  foldSecondary?: boolean;
  compact?: boolean;
  restore?: () => void;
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
  verticalButtons, foldSecondary, compact, restore,
}: StickyFooterProps) {
  const primary = content.includes("primary");
  const secondary = content.includes("secondary");
  const subtitle = content.includes("subtitle");
  const actions = content.includes("actions");
  const pair = primary && secondary;
  const stacked = pair && verticalButtons;
  const folded = compact && foldSecondary;
  const actionList = ACTIONS.map(action => (
    <button key={action.id} type="button" className="sticky-footer__action"
      onClick={e => e.currentTarget.closest("details")?.removeAttribute("open")}>
      <span className="sticky-footer__action-icon" aria-hidden>
        <img src={DIAMONDS} alt="" width={24} height={24} />
      </span>
      <span className="sticky-footer__action-label">{action.label}</span>
    </button>
  ));

  return (
    <div className="sticky-footer"
      data-stack={stacked || undefined}
      data-folded={folded || undefined}
      data-name="MULTISTEP_FOOTER_INFO"
      data-version={version}
      style={
        {
          "--footer-top-gap": `${topGap}px`,
          "--footer-bottom-padding": `${bottomPadding}px`,
        } as CSSProperties
      }
    >
      <div
        className="sticky-footer__island"
        data-name="Content"
        data-background={background}
      >
        {background === "glass" && <TabBarUnderlay className="sticky-footer__glass" />}

        {actions && <div className="sticky-footer__extra" data-small={compact || undefined}>
          <div className="sticky-footer__action-list" inert={compact}>
            <div className="sticky-footer__actions">{actionList}</div>
          </div>
          {compact && (
          <details className="sticky-footer__more" onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }} onKeyDown={event => {
            if (event.key === "Escape") event.currentTarget.open = false;
          }}>
            <summary>Ещё</summary>
            <div className="sticky-footer__actions">{actionList}</div>
          </details>
          )}
        </div>}

        {subtitle && (
          <div className="sticky-footer__subtitle" data-name="Subtitle">
            <p>{subtitleText}</p>
          </div>
        )}

        {(primary || secondary) && (
          <div
            className="sticky-footer__buttons"
            data-pad={subtitle || actions || undefined}
            data-name="Buttons"
          >
            {secondary && <button type="button" className="sticky-footer__secondary"
              inert={stacked && folded}
              aria-label={!stacked && folded ? "Развернуть футер и таббар" : undefined}
              onClick={!stacked && folded ? restore : undefined}>
              <span>{secondaryLabel}</span>
            </button>}
            {stacked && <button type="button" className="sticky-footer__secondary sticky-footer__expand"
              inert={!folded} aria-label="Развернуть футер и таббар" onClick={restore} />}
            {primary && <button type="button" className="sticky-footer__primary">
              <span>{primaryLabel}</span>
            </button>}
          </div>
        )}
      </div>
    </div>
  );
}
