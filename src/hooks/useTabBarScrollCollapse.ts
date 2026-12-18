import { useEffect, useState, type MutableRefObject, type RefObject } from "react";

/**
 * Порог срабатывания: чуть скроллнул вниз — сразу цель «компакт».
 * Промежуточные значения только во время анимации, не как конечное состояние.
 */
const DIRECTION_THRESHOLD_PX = 2;

/** Скорость доезда визуала к 0 или 1 */
const DEFAULT_LERP = 0.18;
const SHRINK_LERP = 0.16;
const SHRINK_EXPAND_LERP = 0.24;

const SHRINK_MORPH_EPS = 0.0005;
/** Реже будим React — визуал идёт через CSS-переменную на morphRef */
const REACT_PROGRESS_STEP = 0.04;

export type TabBarScrollCollapseOptions = {
  lerp?: number;
  expandLerp?: number;
  /** Плавный морф «сжатие при скролле 1»: RAF + CSS var на morphRef */
  shrinkSmooth?: boolean;
  /** Обновляется каждый кадр (для layout/sync без лишних ре-рендеров) */
  progressRef?: MutableRefObject<number>;
  /** Корень .superapp-tabbar — --tabbar-collapse и data-shrink-morph */
  morphRef?: RefObject<HTMLElement | null>;
};

function applyShrinkMorph(el: HTMLElement | null, progress: number) {
  if (!el) return;
  el.style.setProperty("--tabbar-collapse", String(progress));
  el.toggleAttribute("data-shrink-morph", progress > SHRINK_MORPH_EPS);
}

/**
 * Сжатие таббара как переключение стейта (expanded ↔ compact),
 * а не scrub по длине скролла — иначе лейблы «залипают» обрезанными.
 */
export function useTabBarScrollCollapse(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  options: TabBarScrollCollapseOptions = {},
) {
  const shrinkSmooth = options.shrinkSmooth ?? false;
  const lerp = options.lerp ?? (shrinkSmooth ? SHRINK_LERP : DEFAULT_LERP);
  const expandLerp =
    options.expandLerp ?? (shrinkSmooth ? SHRINK_EXPAND_LERP : lerp);
  const [progress, setProgress] = useState(0);

  const { progressRef, morphRef, shrinkSmooth: shrinkMorphDrive } = {
    progressRef: options.progressRef,
    morphRef: options.morphRef,
    shrinkSmooth: options.shrinkSmooth ?? false,
  };

  useEffect(() => {
    if (!enabled) {
      if (progressRef) progressRef.current = 0;
      if (shrinkMorphDrive) applyShrinkMorph(morphRef?.current ?? null, 0);
      setProgress(0);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let lastTop = 0;
    let lastMaxScrollTop = 0;
    let target = 0;
    let visual = progressRef?.current ?? 0;
    let reactProgress = visual;
    let raf = 0;
    let scrollEl: HTMLElement | null = null;

    const findScrollEl = () =>
      root.querySelector<HTMLElement>(".mobile-screen__scroll-target") ??
      root.querySelector<HTMLElement>('[data-name="Body"]');

    const publish = (next: number, forceReact = false) => {
      if (progressRef) progressRef.current = next;
      if (shrinkMorphDrive) applyShrinkMorph(morphRef?.current ?? null, next);
      if (shrinkMorphDrive) {
        const deltaReact = Math.abs(next - reactProgress);
        if (
          forceReact ||
          deltaReact >= REACT_PROGRESS_STEP ||
          next === 0 ||
          next === 1
        ) {
          reactProgress = next;
          setProgress(next);
        }
        return;
      }
      reactProgress = next;
      setProgress(next);
    };

    const tick = () => {
      const delta = target - visual;
      const snap = shrinkSmooth ? 0.002 : 0.001;
      if (Math.abs(delta) < snap) {
        visual = target;
        publish(visual, true);
        raf = 0;
        return;
      }
      const step = target < visual ? expandLerp : lerp;
      visual += delta * step;
      publish(visual);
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
        publish(1, true);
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
      if (progressRef) progressRef.current = 0;
      if (shrinkMorphDrive) applyShrinkMorph(morphRef?.current ?? null, 0);
      setProgress(0);
    };
  }, [enabled, expandLerp, lerp, morphRef, progressRef, rootRef, shrinkMorphDrive]);

  return progress;
}