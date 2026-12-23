import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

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

export function ReplaceFooterButtonLabel({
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
