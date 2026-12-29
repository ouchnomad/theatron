import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Порог срабатывания: чуть скроллнул вниз — сразу цель «компакт».
 * Промежуточные значения только во время анимации, не как конечное состояние.
 */
const DIRECTION_THRESHOLD_PX = 2;

/**
 * Сжатие таббара как переключение стейта (expanded ↔ compact),
 * а не scrub по длине скролла — иначе лейблы «залипают» обрезанными.
 */
export function useTabBarScrollCollapse(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  duration: number,
  expandDuration = duration,
  immediateStart = false,
  recorded = false,
  expandOnlyAtTop = false,
) {
  const [progress, setProgress] = useState(0);

  const [openingWeight,setOpeningWeight] = useState(0);
  const durationRef = useRef({duration, expandDuration});
  useEffect(() => { durationRef.current = {duration, expandDuration}; }, [duration, expandDuration]);
  const expand = useRef(() => {});
  useEffect(() => {
    if (!enabled) {
      setProgress(0);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let lastTop = 0;
    let lastMaxScrollTop = 0;
    let target = 0;
    let visual = 0;
    let raf = 0;
    let scrollEl: HTMLElement | null = null;

    const findScrollEl = () =>
      root.querySelector<HTMLElement>('[data-name="Body"]');

    let start = 0;
    let elapsed = 0;
    let from = 0;
    let blend = 0;
    let startBlend = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = (now: number) => {
      elapsed += Math.max(0, now - start) / (target ? durationRef.current.duration : durationRef.current.expandDuration);
      start = now;
      const t = Math.min(1, elapsed);
      if (recorded) {
        // Blend directions on an interrupted scroll, without jumping tracks.
        const u = Math.min(1,t*4);
        blend = startBlend + (1-target-startBlend)*u*u*(3-2*u);
        setOpeningWeight(blend);
      }
      const ease = t*t*(3-2*t);
      const curve = recorded ? t : immediateStart
        ? .85*t*(1+t-t*t) + .15*ease
        : ease + .35*t*t*(1-t)*(1-t)*(1-2*t);
      visual = from + (target - from) * curve;
      setProgress(visual);
      raf = t < 1 ? requestAnimationFrame(tick) : 0;
    };

    const setTarget = (next: 0 | 1) => {
      if (next === target) return;
      target = next;
      from = visual;
      startBlend = from===0 || from===1 ? 1-next : blend;
      elapsed = 0;
      start = performance.now();
      cancelAnimationFrame(raf);
      if (reduced.matches) {
        visual = next;
        setProgress(next);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    expand.current = () => setTarget(0);

    const onScroll = () => {
      const el = scrollEl ?? findScrollEl();
      if (!el) return;
      scrollEl = el;

      const top = el.scrollTop;
      const maxScrollTop = el.scrollHeight - el.clientHeight;
      const wasAtEnd = Math.abs(lastMaxScrollTop - lastTop) < 2;
      const endMoved = maxScrollTop !== lastMaxScrollTop;
      const delta = top - lastTop;
      lastTop = top;
      lastMaxScrollTop = maxScrollTop;

      // У самого верха всегда раскрыт
      if (top <= 0) {
        setTarget(0);
        return;
      }

      // Изменение резерва сохраняет доскролл во время сжатия таббара.
      if (endMoved && wasAtEnd && Math.abs(maxScrollTop - top) < 2) return;

      if (delta > DIRECTION_THRESHOLD_PX) {
        setTarget(1);
      } else if (!expandOnlyAtTop && delta < -DIRECTION_THRESHOLD_PX) {
        setTarget(0);
      }
    };

    const el = findScrollEl();
    if (el) {
      scrollEl = el;
      lastTop = el.scrollTop;
      lastMaxScrollTop = el.scrollHeight - el.clientHeight;
      if (el.scrollTop > 0) {
        // Уже не наверху — компакт, без промежуточного «залипания»
        target = 1;
        visual = 1;
        setProgress(1);
      }
      el.addEventListener("scroll", onScroll, { passive: true });
    }

    const observer = new MutationObserver(() => {
      const next = findScrollEl();
      if (next && next !== scrollEl) {
        scrollEl?.removeEventListener("scroll", onScroll);
        scrollEl = next;
        lastTop = next.scrollTop;
        lastMaxScrollTop = next.scrollHeight - next.clientHeight;
        next.addEventListener("scroll", onScroll, { passive: true });
      }
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      scrollEl?.removeEventListener("scroll", onScroll);
      setProgress(0);
    };
  }, [enabled, rootRef, immediateStart, recorded, expandOnlyAtTop]);

  return { progress, openingWeight, expand: () => expand.current() };
}
