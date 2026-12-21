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
}: StickyFooterProps) {
  const primary = content.includes("primary");
  const secondary = content.includes("secondary");
  const subtitle = content.includes("subtitle");
  const actions = content.includes("actions");

  return (
    <div
      className="sticky-footer"
      data-name="MULTISTEP_FOOTER_INFO"
      data-version={version}
      style={{ "--footer-top-gap": `${topGap}px`, "--footer-bottom-padding": `${bottomPadding}px` } as CSSProperties}
    >
      <div className="sticky-footer__island" data-name="Content" data-background={background}>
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
            className="sticky-footer__buttons"
            data-pad={subtitle || actions || undefined}
            data-name="Buttons"
          >
            {secondary && (
              <button type="button" className="sticky-footer__secondary">
                {secondaryLabel}
              </button>
            )}
            {primary && (
              <button type="button" className="sticky-footer__primary">
                {primaryLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
