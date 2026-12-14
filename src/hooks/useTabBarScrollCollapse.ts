import { useEffect, useState, type RefObject } from "react";

/**
 * Порог срабатывания: чуть скроллнул вниз — сразу цель «компакт».
 * Промежуточные значения только во время анимации, не как конечное состояние.
 */
const DIRECTION_THRESHOLD_PX = 2;

/** Скорость доезда визуала к 0 или 1 */
const LERP = 0.18;

/**
 * Сжатие таббара как переключение стейта (expanded ↔ compact),
 * а не scrub по длине скролла — иначе лейблы «залипают» обрезанными.
 */
export function useTabBarScrollCollapse(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>
) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setProgress(0);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let lastTop = 0;
    let target = 0;
    let visual = 0;
    let raf = 0;
    let scrollEl: HTMLElement | null = null;

    const findScrollEl = () =>
      root.querySelector<HTMLElement>('[data-name="Body"]');

    const tick = () => {
      const delta = target - visual;
      if (Math.abs(delta) < 0.001) {
        visual = target;
        setProgress(visual);
        raf = 0;
        return;
      }
      visual += delta * LERP;
      setProgress(visual);
      raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const setTarget = (next: 0 | 1) => {
      if (next === target) return;
      target = next;
      kick();
    };

    const onScroll = () => {
      const el = scrollEl ?? findScrollEl();
      if (!el) return;
      scrollEl = el;

      const top = el.scrollTop;
      const delta = top - lastTop;
      lastTop = top;

      // У самого верха всегда раскрыт
      if (top <= 0) {
        setTarget(0);
        return;
      }

      if (delta > DIRECTION_THRESHOLD_PX) {
        setTarget(1);
      } else if (delta < -DIRECTION_THRESHOLD_PX) {
        setTarget(0);
      }
    };

    const el = findScrollEl();
    if (el) {
      scrollEl = el;
      lastTop = el.scrollTop;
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
  }, [enabled, rootRef]);

  return progress;
}