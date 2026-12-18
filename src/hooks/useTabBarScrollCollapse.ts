import { useEffect, useState, type RefObject } from "react";

/**
 * Порог срабатывания: чуть скроллнул вниз — сразу цель «компакт».
 * Промежуточные значения только во время анимации, не как конечное состояние.
 */
const DIRECTION_THRESHOLD_PX = 2;

/** Скорость доезда визуала к 0 или 1 (меньше — плавнее) */
const DEFAULT_LERP = 0.18;
const SHRINK_LERP = 0.09;
const SHRINK_EXPAND_LERP = 0.11;

export type TabBarScrollCollapseOptions = {
  lerp?: number;
  /** Быстрее раскрытие при скролле вверх */
  expandLerp?: number;
  /** Плавный морф «сжатие при скролле 1» */
  shrinkSmooth?: boolean;
};

/**
 * Сжатие таббара как переключение стейта (expanded ↔ compact),
 * а не scrub по длине скролла — иначе лейблы «залипают» обрезанными.
 */
export function useTabBarScrollCollapse(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  options: TabBarScrollCollapseOptions = {},
) {
  const lerp = options.lerp ?? (options.shrinkSmooth ? SHRINK_LERP : DEFAULT_LERP);
  const expandLerp =
    options.expandLerp ?? (options.shrinkSmooth ? SHRINK_EXPAND_LERP : lerp);
  const shrinkSmooth = options.shrinkSmooth ?? false;
  const [progress, setProgress] = useState(0);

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
      root.querySelector<HTMLElement>(".mobile-screen__scroll-target") ??
      root.querySelector<HTMLElement>('[data-name="Body"]');

    const tick = () => {
      const delta = target - visual;
      const snap = shrinkSmooth ? 0.0004 : 0.001;
      if (Math.abs(delta) < snap) {
        visual = target;
        setProgress(visual);
        raf = 0;
        return;
      }
      const step = target < visual ? expandLerp : lerp;
      const ease = shrinkSmooth
        ? step * (0.35 + 0.65 * Math.min(1, Math.abs(delta) * 4))
        : step;
      visual += delta * ease;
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
      const maxScrollTop = el.scrollHeight - el.clientHeight;
      const wasAtEnd = Math.abs(lastMaxScrollTop - lastTop) < 2;
      const endMoved = maxScrollTop !== lastMaxScrollTop;
      const delta = top - lastTop;
      lastTop = top;
      lastMaxScrollTop = maxScrollTop;

      if (top <= 0) {
        setTarget(0);
        return;
      }

      if (endMoved && wasAtEnd && Math.abs(maxScrollTop - top) < 2) return;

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
      lastMaxScrollTop = el.scrollHeight - el.clientHeight;
      if (el.scrollTop > 0) {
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
  }, [enabled, expandLerp, lerp, shrinkSmooth, rootRef]);

  return progress;
}