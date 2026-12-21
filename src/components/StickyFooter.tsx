import { Underlay as TabBarUnderlay } from "@alfalab/core-components-tab-bar-island/esm/components/underlay";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { BuildVersion } from "../screens/insetLayout";
import "./StickyFooter.css";
import { assetUrl } from "../lib/assets";

const MARQUEE_GAP_PX = 32;
const MARQUEE_SPEED_PX_PER_SEC = 20;

export type ReplaceFooterButtonLabelMode = "fade" | "multiline";

function StickyFooterButtonLabelMultiline({ text }: { text: string }) {
  return (
    <span className="sticky-footer__btn-label sticky-footer__btn-label--multiline">
      {text}
    </span>
  );
}

function StickyFooterButtonLabelFade({ text }: { text: string }) {
  const viewportRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [marqueeActive, setMarqueeActive] = useState(false);
  const [marqueeShift, setMarqueeShift] = useState(0);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const measure = measureRef.current;
    if (!viewport || !measure) {
      return;
    }

    const update = () => {
      const textWidth = measure.scrollWidth;
      const available = viewport.clientWidth;
      const overflows = textWidth > available + 1;
      setMarqueeActive(overflows);
      if (overflows) {
        setMarqueeShift(textWidth);
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [text]);

  const marqueeStyle = marqueeActive
    ? ({
        "--marquee-shift": `${marqueeShift}px`,
        "--marquee-gap": `${MARQUEE_GAP_PX}px`,
        "--marquee-duration": `${Math.max(
          6,
          (marqueeShift + MARQUEE_GAP_PX) / MARQUEE_SPEED_PX_PER_SEC,
        )}s`,
      } as CSSProperties)
    : undefined;

  return (
    <span
      className="sticky-footer__btn-label"
      ref={viewportRef}
      data-fade={marqueeActive || undefined}
    >
      <span
        className="sticky-footer__btn-label-track"
        data-marquee={marqueeActive || undefined}
        style={marqueeStyle}
      >
        <span ref={measureRef} className="sticky-footer__btn-label-chunk">
          {text}
        </span>
        {marqueeActive ? (
          <span className="sticky-footer__btn-label-chunk" aria-hidden>
            {text}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function StickyFooterButtonLabel({
  text,
  mode,
}: {
  text: string;
  mode: ReplaceFooterButtonLabelMode;
}) {
  if (mode === "multiline") {
    return <StickyFooterButtonLabelMultiline text={text} />;
  }
  return <StickyFooterButtonLabelFade text={text} />;
}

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
  dockConcept?: boolean;
  replaceConcept?: boolean;
  replaceLabelMode?: ReplaceFooterButtonLabelMode;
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
  dockConcept = false,
  replaceConcept = false,
  replaceLabelMode = "fade",
  collapseProgress = 0,
}: StickyFooterProps) {
  const primary = content.includes("primary");
  const secondary = content.includes("secondary");
  const subtitle = content.includes("subtitle");
  const actions = content.includes("actions");
  const meta = subtitle || actions;
  const toBe = version === "to-be";
  const dock = toBe && dockConcept;
  const replace = toBe && replaceConcept;
  const conceptFooter = dock || replace;

  const buttons = (
    <>
      {secondary && (
        <button type="button" className="sticky-footer__secondary">
          {replace ? (
            <StickyFooterButtonLabel text={secondaryLabel} mode={replaceLabelMode} />
          ) : (
            secondaryLabel
          )}
        </button>
      )}
      {primary && (
        <button type="button" className="sticky-footer__primary">
          {replace ? (
            <StickyFooterButtonLabel text={primaryLabel} mode={replaceLabelMode} />
          ) : (
            primaryLabel
          )}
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
      ]
        .filter(Boolean)
        .join(" ")}
      data-replace-label-mode={replace ? replaceLabelMode : undefined}
      data-name="MULTISTEP_FOOTER_INFO"
      data-version={version}
      style={
        {
          "--footer-top-gap": `${topGap}px`,
          "--footer-bottom-padding": `${bottomPadding}px`,
          ...(conceptFooter ? { "--footer-collapse": String(collapseProgress) } : {}),
        } as CSSProperties
      }
    >
      <div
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
