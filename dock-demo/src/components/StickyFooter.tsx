import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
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

export function StickyFooterButtonLabel({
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
export const SUBTITLE =
  "Нажимая «Оплатить», вы соглашаетесь с условиями полиса-оферты";

const ACTIONS = [
  { id: "edit", label: "Редактировать" },
  { id: "delete", label: "Удалить подписку" },
] as const;

export type StickyFooterPart = "primary" | "secondary" | "subtitle" | "actions";
export type StickyFooterBackground = "solid" | "glass" | "screen" | "transparent";

export type StickyFooterProps = {
  content: readonly StickyFooterPart[];
  background: StickyFooterBackground;
  version: "as-is" | "to-be";
  topGap: number;
  bottomPadding: number;
  primaryLabel?: string;
  secondaryLabel?: string;
  subtitleText: string;
  labelMode: ReplaceFooterButtonLabelMode;
  primarySlot?: ReactNode;
  actionsInert?: boolean;
  separateMore?: boolean;
  onExpand?: () => void;
};

export function StickyFooter({
  content,
  background,
  version,
  topGap,
  bottomPadding,
  primaryLabel = "Label",
  subtitleText, labelMode, primarySlot, separateMore, onExpand, actionsInert,
  secondaryLabel = "Label",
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


        {actions && (
          <div className="sticky-footer__actions-wrap" inert={actionsInert || !!onExpand}>
            <div className="sticky-footer__actions-clip">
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
            </div>
          </div>
        )}

        {subtitle && (
          <div className="sticky-footer__subtitle" data-name="Subtitle">
            <p>{subtitleText}</p>
          </div>
        )}

        {(primary || secondary || separateMore) && (
          <div
            className="sticky-footer__buttons"
            data-pad={subtitle ? "subtitle" : actions && (primary || secondary) ? "actions" : undefined}
            data-name="Buttons"
          >
            {secondary && (
              <button type="button" className="sticky-footer__secondary"
                inert={separateMore && !!onExpand}
                onClick={separateMore ? undefined : onExpand} aria-label={!separateMore && onExpand ? "Развернуть футер" : undefined}>
                <StickyFooterButtonLabel text={secondaryLabel} mode={labelMode} />
              </button>
            )}
            {separateMore && (
              <button type="button" className="sticky-footer__more"
                aria-label="Развернуть футер" inert={!onExpand} onClick={onExpand} />
            )}
            {primary && (primarySlot ?? (
              <button type="button" className="sticky-footer__primary">
                <StickyFooterButtonLabel text={primaryLabel} mode={labelMode} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
