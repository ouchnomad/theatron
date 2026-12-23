import { useCallback, useId, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MobileFrame } from "./components/MobileFrame";
import { StickyFooter, StickyFooterButtonLabel, SUBTITLE, type StickyFooterPart, type StickyFooterBackground, type ReplaceFooterButtonLabelMode } from "./components/StickyFooter";
import { FAB_SRC, TAB_ITEMS } from "./components/tabs";
import { useSuperAppScrollLayout } from "./hooks/useSuperAppScrollLayout";
import { useTabBarScrollCollapse } from "./hooks/useTabBarScrollCollapse";
import { DummyScreen } from "./screens/DummyScreen";
import "./screens/MobileScreen.css";
import { LiquidSpectrum } from "./LiquidSpectrum";
import "./DockDemo.css";

const parts = ["primary", "secondary", "subtitle", "actions"] as const;
const partLabels = ["Primary", "Secondary", "Подпись", "Actions"];
const defaults = {
  visible: true, subtitle: SUBTITLE, background: "glass" as StickyFooterBackground,
  content: ["primary", "secondary"] as StickyFooterPart[],
  gradientContent: ["primary"] as StickyFooterPart[],
  labelMode: "fade" as ReplaceFooterButtonLabelMode,
  top: 20, bottom: 8, side: 12,
  variant: "more", primary: "Продолжить", secondary: "Назад",
  payment: "Оплатить 10 843 ₽", speed: 1, gradientSpeed: 1, vertical: false,
};
const storageKey = "dock-demo.controls.v1";

function readControls(): typeof defaults {
  try {
    const saved = { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) ?? "null") };
    if (Array.isArray(saved.content) && Array.isArray(saved.gradientContent) && Object.entries(defaults).every(([key, value]) => typeof saved[key] === typeof value)
      && ["more", "collapse", "gradient", "liquid"].includes(saved.variant)
      && saved.gradientSpeed >= .25 && saved.gradientSpeed <= 3
      && saved.speed >= .25 && saved.speed <= 3) return saved;
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return defaults;
}

export function DockDemo() {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(3);
  useSuperAppScrollLayout(viewport);
  const [controls, setControls] = useState(readControls);
  const { variant, primary, secondary, payment, vertical } = controls;
  const update = (patch: Partial<typeof defaults>) => setControls(prev => ({ ...prev, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(controls));
    } catch {
      // Keep the controls usable even when persistence is blocked.
    }
  }, [controls]);
  const gradient = variant === "gradient" || variant === "liquid";
  const more = variant === "more";
  const { visible, subtitle, background, labelMode, top, bottom, side } = controls;
  const contentKey = gradient ? "gradientContent" : "content";
  const content = controls[contentKey];
  const shown = visible && content.length > 0;
  const pair = content.includes("primary") && content.includes("secondary");
  const stacked = vertical && pair && !gradient;
  const bar = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const footer = bar.current?.querySelector<HTMLElement>(".sticky-footer");
    if (!footer) return;
    const measure = () => setHeight(footer.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(footer);
    return () => observer.disconnect();
  }, [shown]);
  const speedKey = gradient ? "gradientSpeed" : "speed";
  const speed = controls[speedKey];
  const duration = Math.round((gradient ? 2000 : 560) / speed);
  const { progress, expand } = useTabBarScrollCollapse(shown && !gradient, viewport, duration);
  const compact = progress > 0.5;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const separateMore = more && (stacked || (!pair && content.includes("actions")));
  const row = separateMore ? ease(Math.min(1, progress / .72)) : 1 - (1 - Math.min(1, progress / .4)) ** 3;
  const stackHeight = stacked ? 64 * (1 - progress) * (separateMore ? 1 : 1 + .72 * progress) : 0;
  const drop = more ? progress : ease(Math.max(0, (progress - .38) / .62));
  const lift = (64 + bottom) * (1 - drop);
  const style = {
    "--collapse": progress,
    "--actions-track": `${1 - progress}fr`,
    "--row": row,
    "--stack-height": `${stackHeight}px`,
    "--shrink": ease(Math.min(1, progress / .65)),
    "--lift": `${lift}px`,
    "--side": `${side - 12}px`,
    "--reserve": `${shown ? 24 + lift + height + top : 108}px`,
  } as CSSProperties;

  return (
    <main className="dock-demo" style={style}>
      <div className="dock-demo__controls">
      <select className="dock-demo__variant" aria-label="Вариант футера"
        value={variant} onChange={event => update({ variant: event.target.value })}>
        <option value="collapse">Сворачивание в центр</option>
        <option value="gradient">Градиент по кругу</option>
        <option value="liquid">Жидкий спектр</option>
        <option value="more">Сворачивание в троеточие</option>
      </select>
      <div className="dock-demo__layout" role="group" aria-label="Видимость футера">
        <button aria-pressed={visible} onClick={() => update({ visible: true })}>Показать</button>
        <button aria-pressed={!visible} onClick={() => update({ visible: false })}>Скрыть</button>
      </div>
      {visible && <>
        <fieldset className="dock-demo__parts">
          <legend>Наполнение</legend>
          {parts.map((part, i) => (
            <button key={part} aria-pressed={content.includes(part)}
              onClick={() => update({ [contentKey]: content.includes(part)
                ? content.filter(item => item !== part) : [...content, part] })}>
              {partLabels[i]}
            </button>
          ))}
        </fieldset>
        {!gradient && pair && (
          <div className="dock-demo__layout" role="group" aria-label="Положение кнопок">
            <button aria-pressed={!vertical} onClick={() => update({ vertical: false })}>Горизонтально</button>
            <button aria-pressed={vertical} onClick={() => update({ vertical: true })}>Вертикально</button>
          </div>
        )}
        <div className="dock-demo__labels">
          {content.includes("secondary") && <label>Secondary<input value={secondary} onChange={e => update({ secondary: e.target.value })} /></label>}
          {content.includes("primary") && <label>Primary<input value={gradient ? payment : primary}
            onChange={e => update({ [gradient ? "payment" : "primary"]: e.target.value })} /></label>}
        </div>
        {content.includes("subtitle") && <div className="dock-demo__labels">
          <label>Текст подписи<input value={subtitle} onChange={e => update({ subtitle: e.target.value })} /></label>
        </div>}
        {(content.includes("primary") || content.includes("secondary")) && <>
          <span>Длинный текст в кнопках</span>
          <div className="dock-demo__layout">
            <button aria-pressed={labelMode === "fade"} onClick={() => update({ labelMode: "fade" })}>Фейд</button>
            <button aria-pressed={labelMode === "multiline"} onClick={() => update({ labelMode: "multiline" })}>2 строки</button>
          </div>
        </>}
        <label className="dock-demo__background">Фон
          <select className="dock-demo__variant" value={background}
            onChange={e => update({ background: e.target.value as StickyFooterBackground })}>
            <option value="glass">Стекло</option>
            <option value="solid">Сплошной</option>
            <option value="screen">Цвет экрана</option>
            <option value="transparent">Прозрачный</option>
          </select>
        </label>
        <span>Отступы, px</span>
        <div className="dock-demo__labels">
          {(["top", "side", "bottom"] as const).map((key, i) => {
            const max = key === "side" ? 80 : 500;
            return <label key={key}>{["Сверху", "По бокам", "До таббара"][i]}
              <input type="number" min={0} max={max} value={controls[key]}
                onChange={e => update({ [key]: Math.min(max, Math.max(0, Number(e.target.value))) })} />
            </label>;
          })}
        </div>
      </>}
      {shown && (!gradient || content.includes("primary")) && (
        <label className="dock-demo__speed">
          Скорость
          <input type="range" min="0.25" max="3" step="0.25" value={speed}
            aria-label="Скорость анимации" aria-valuetext={`${speed}×`}
            onChange={event => update({ [speedKey]: event.target.valueAsNumber })} />
          <span>{speed.toLocaleString("ru-RU")}× · {duration} мс</span>
        </label>
      )}
      </div>
      <MobileFrame>
        <div className="mobile-screen mobile-screen--figma">
          <div className="mobile-screen__viewport" ref={viewport}>
            <DummyScreen />
          </div>
          <div ref={bar} className="dock-demo__bar" data-pair={pair} data-more={more} data-stacked={stacked}>
            <nav inert={more && compact} aria-label="Разделы">
              {TAB_ITEMS.map((item, index) => (
                <button key={item.key} aria-label={item.label}
                  aria-pressed={active === index}
                  hidden={progress === 1 && active !== index}
                  disabled={compact && active !== index}
                  onClick={() => {
                    if (compact) {
                      viewport.current?.querySelector('[data-name="Body"]')?.scrollTo({ top: 0, behavior: "smooth" });
                    } else {
                      setActive(index);
                    }
                  }}>
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            {shown && (
              <StickyFooter version="to-be" content={content} subtitleText={subtitle} labelMode={labelMode}
                primarySlot={gradient ? <PaymentFooter key={variant} liquid={variant === "liquid"} speed={speed} label={payment} mode={labelMode} /> : undefined}
                primaryLabel={primary} secondaryLabel={secondary}
                separateMore={separateMore}
                onExpand={more && compact && (pair || separateMore) ? expand : undefined}
                background={background} topGap={top} bottomPadding={0} />
            )}
            <img src={FAB_SRC} alt="Ассистент" />
          </div>
          <div className="mobile-screen__home-area" data-system="ios">
            <span className="mobile-screen__home-indicator" />
          </div>
        </div>
      </MobileFrame>
    </main>
  );
}

// Follow the capsule clockwise, reducing the radius continuously over two laps.
function capsuleSpiral(width: number, height: number) {
  const cy = height / 2;
  const straight = Math.max(0, width - height);
  const arc = Math.PI * cy;
  const perimeter = 2 * (straight + arc);
  const points = [];
  for (let i = 0; i <= 480; i++) {
    const t = i / 480;
    const distance = ((2 * t + .25) % 1) * perimeter;
    const radius = cy * (1 - t);
    let x, y;
    if (distance < straight) {
      x = cy + distance;
      y = cy - radius;
    } else if (distance < straight + arc) {
      const angle = (distance - straight) / cy;
      x = width - cy + radius * Math.sin(angle);
      y = cy - radius * Math.cos(angle);
    } else if (distance < perimeter - arc) {
      x = width - cy - (distance - straight - arc);
      y = cy + radius;
    } else {
      const angle = (distance - perimeter + arc) / cy;
      x = cy - radius * Math.sin(angle);
      y = cy + radius * Math.cos(angle);
    }
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return "M" + points.join(" L");
}

function SpiralReveal() {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [path, setPath] = useState("");
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => setPath(capsuleSpiral(el.clientWidth, el.clientHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <svg ref={svg} className="dock-demo__spiral" aria-hidden="true">
      <defs>
        <filter id={id + "-blur"} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill="white" />
          <path d={path} pathLength="1" stroke="black" strokeWidth="23" fill="none"
            strokeLinecap="round" strokeDasharray="1 1" filter={`url(#${id}-blur)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="#202024" mask={`url(#${id})`} />
    </svg>
  );
}

function PaymentFooter({ label, mode, speed, liquid }: { liquid: boolean; speed: number; label: string; mode: ReplaceFooterButtonLabelMode }) {
  const [loading, setLoading] = useState(false);

  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => setUnavailable(true), []);
  const shader = liquid && !unavailable;
  const paymentRef = useRef<HTMLDivElement>(null);
  const remaining = useRef(2000);

  useLayoutEffect(() => {
    // Keep the current position when the slider moves mid-animation.
    paymentRef.current?.getAnimations({ subtree: true }).forEach(animation => {
      if (animation instanceof CSSAnimation && !animation.animationName.includes("marquee")) {
        animation.updatePlaybackRate(speed);
      }
    });
    if (!loading) {
      remaining.current = 2000;
      return;
    }
    const start = performance.now();
    const timer = window.setTimeout(() => setLoading(false), remaining.current / speed);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - start) * speed);
    };
  }, [loading, speed]);

  return (
    <div ref={paymentRef} className="dock-demo__payment" data-liquid={shader} data-loading={loading}
      style={{ "--payment-speed": speed } as CSSProperties}>
      {!shader && <div className="dock-demo__rim"><Spectrum /></div>}
      <button type="button" className="sticky-footer__primary"
        disabled={loading} aria-busy={loading}
        aria-label={loading ? "Обработка платежа" : undefined}
        onClick={() => setLoading(true)}>
        {shader ? <LiquidSpectrum speed={speed} loading={loading} fallback={fallback} /> : (
          <><Spectrum />{loading && <SpiralReveal />}</>
        )}
        <span className="dock-demo__label"><StickyFooterButtonLabel text={label} mode={mode} /></span>
        <span className="dock-demo__spinner" aria-hidden="true" />
      </button>
    </div>
  );
}

function Spectrum() {
  return (
    <span className="dock-demo__spectrum" aria-hidden="true">
      {["#ff174c", "#ff7300", "#ffda00", "#00ed98", "#00cdff", "#304aff", "#8825ff", "#ff16be"].map(
        (color, index, colors) => (
          <span key={color} style={{ color, "--start": `${100 * index / colors.length}%` } as CSSProperties} />
        )
      )}
    </span>
  );
}
