import { useEffect, useState, type MutableRefObject, type RefObject } from "react";

/**
 * Порог срабатывания: чуть скроллнул вниз — сразу цель «компакт».
 * Промежуточные значения только во время анимации, не как конечное состояние.
 */
const DIRECTION_THRESHOLD_PX = 2;

/** Скорость доезда визуала к 0 или 1, если песочница не задала свою */
const DEFAULT_LERP = 0.18;

const CSS_MORPH_EPS = 0.0005;
/** Реже будим React — визуал идёт через CSS-переменную на morphRef */
const REACT_PROGRESS_STEP = 0.04;

export type ScrollCollapseOptions = {
  lerp?: number;
  expandLerp?: number;
  /** RAF + CSS var на morphRef, React обновляется реже */
  cssDrive?: boolean;
  /** Обновляется каждый кадр (для layout/sync без лишних ре-рендеров) */
  progressRef?: MutableRefObject<number>;
  /** Корень .superapp-tabbar — --tabbar-collapse и data-shrink-morph */
  morphRef?: RefObject<HTMLElement | null>;
  /** Предок: --tabbar-collapse наследует футер, без React-кадров */
  hostRef?: RefObject<HTMLElement | null>;
  /** Зафиксированный кадр 0…1: скролл не двигает морф */
  holdProgress?: number | null;
  /** Пауза перед стартом сжатия/раскрытия после смены направления, мс */
  delayMs?: number;
  /** У низа страницы — вернуть expanded (progress → 0) */
  expandAtEnd?: boolean;
  /** Ссылка на принудительное раскрытие (шеврон / компактный островок) */
  expandRef?: MutableRefObject<(() => void) | null>;
};

function applyCssMorph(
  el: HTMLElement | null,
  progress: number,
  host?: HTMLElement | null,
) {
  if (el) {
    el.style.setProperty("--tabbar-collapse", String(progress));
    el.toggleAttribute("data-shrink-morph", progress > CSS_MORPH_EPS);
  }
  host?.style.setProperty("--tabbar-collapse", String(progress));
}

function resetCssMorph(
  progressRef: MutableRefObject<number> | undefined,
  cssDrive: boolean,
  morphRef: RefObject<HTMLElement | null> | undefined,
  hostRef: RefObject<HTMLElement | null> | undefined,
) {
  if (progressRef) progressRef.current = 0;
  if (cssDrive) applyCssMorph(morphRef?.current ?? null, 0, hostRef?.current ?? null);
}

/**
 * Сжатие таббара как переключение стейта (expanded ↔ compact),
 * а не scrub по длине скролла — иначе лейблы «залипают» обрезанными.
 */
function isAtScrollEnd(top: number, maxScrollTop: number) {
  return maxScrollTop > 0 && Math.abs(maxScrollTop - top) < 1;
}

export function useScrollCollapse(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  options: ScrollCollapseOptions = {},
) {
  const cssDrive = options.cssDrive ?? false;
  const lerp = options.lerp ?? DEFAULT_LERP;
  const expandLerp = options.expandLerp ?? lerp;
  const holdProgress = options.holdProgress ?? null;
  const delayMs = Math.max(0, options.delayMs ?? 0);
  const expandAtEnd = options.expandAtEnd ?? false;
  const [progress, setProgress] = useState(0);

  const { progressRef, morphRef, hostRef, expandRef } = {
    progressRef: options.progressRef,
    morphRef: options.morphRef,
    hostRef: options.hostRef,
    expandRef: options.expandRef,
  };

  useEffect(() => {
    if (!enabled) {
      resetCssMorph(progressRef, cssDrive, morphRef, hostRef);
      if (expandRef) expandRef.current = null;
      setProgress(0);
      return;
    }

    const publish = (next: number, forceReact = false) => {
      if (progressRef) progressRef.current = next;
      if (cssDrive) applyCssMorph(morphRef?.current ?? null, next, hostRef?.current ?? null);
      if (cssDrive) {
        setProgress((current) => {
          const deltaReact = Math.abs(next - current);
          if (
            forceReact ||
            deltaReact >= REACT_PROGRESS_STEP ||
            next === 0 ||
            next === 1
          ) {
            return next;
          }
          return current;
        });
        return;
      }
      setProgress(next);
    };

    if (holdProgress != null) {
      const held = Math.min(1, Math.max(0, holdProgress));
      publish(held, true);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let lastTop = 0;
    let lastMaxScrollTop = 0;
    let target = 0;
    let visual = progressRef?.current ?? 0;
    let raf = 0;
    let lastTs = 0;
    let delayTimer = 0;
    let pendingTarget: 0 | 1 | null = null;
    let scrollEl: HTMLElement | null = null;
    const frameMs = 1000 / 60;

    const findScrollEl = () =>
      root.querySelector<HTMLElement>(".mobile-screen__scroll-target") ??
      root.querySelector<HTMLElement>('[data-name="Body"]');

    const clearDelay = () => {
      if (delayTimer) {
        window.clearTimeout(delayTimer);
        delayTimer = 0;
      }
      pendingTarget = null;
    };

    const tick = (now: number) => {
      const dt = lastTs ? Math.min(48, now - lastTs) : frameMs;
      lastTs = now;
      const delta = target - visual;
      const snap = cssDrive ? 0.002 : 0.001;
      if (Math.abs(delta) < snap) {
        visual = target;
        publish(visual, true);
        raf = 0;
        lastTs = 0;
        return;
      }
      /* Per-frame lerp → time-based: одинаковый ход при просадке FPS */
      const step = target < visual ? expandLerp : lerp;
      const alpha = 1 - (1 - step) ** (dt / frameMs);
      visual += delta * alpha;
      publish(visual);
      raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) {
        lastTs = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const applyTarget = (next: 0 | 1) => {
      if (next === target) return;
      target = next;
      kick();
    };

    const setTarget = (next: 0 | 1) => {
      if (delayMs <= 0) {
        clearDelay();
        applyTarget(next);
        return;
      }

      if (next === target) {
        clearDelay();
        return;
      }

      if (pendingTarget === next) return;

      clearDelay();
      pendingTarget = next;
      delayTimer = window.setTimeout(() => {
        delayTimer = 0;
        pendingTarget = null;
        applyTarget(next);
      }, delayMs);
    };

    if (expandRef) {
      expandRef.current = () => setTarget(0);
    }

    const onScroll = () => {
      const el = scrollEl ?? findScrollEl();
      if (!el) return;
      scrollEl = el;

      const top = el.scrollTop;
      const maxScrollTop = el.scrollHeight - el.clientHeight;
      const wasAtEnd = Math.abs(lastMaxScrollTop - lastTop) < 2;
      const endMoved = maxScrollTop !== lastMaxScrollTop;
      const atEnd = isAtScrollEnd(top, maxScrollTop);
      const delta = top - lastTop;
      lastTop = top;
      lastMaxScrollTop = maxScrollTop;

      if (top <= 0) {
        setTarget(0);
        return;
      }

      if (expandAtEnd && atEnd) {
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
      const atEnd = isAtScrollEnd(el.scrollTop, lastMaxScrollTop);
      target = el.scrollTop > 0 ? 1 : 0;
      if (expandAtEnd && atEnd) target = 0;
      if (Math.abs(target - visual) < CSS_MORPH_EPS) {
        visual = target;
        publish(visual, true);
      } else if (visual <= CSS_MORPH_EPS || visual >= 1 - CSS_MORPH_EPS) {
        visual = target;
        publish(visual, true);
      } else {
        publish(visual, true);
        kick();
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
      clearDelay();
      if (expandRef) expandRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      scrollEl?.removeEventListener("scroll", onScroll);
    };
  }, [
    cssDrive,
    delayMs,
    enabled,
    expandAtEnd,
    expandLerp,
    expandRef,
    holdProgress,
    hostRef,
    lerp,
    morphRef,
    progressRef,
    rootRef,
  ]);

  useEffect(() => {
    if (enabled) return;
    return () => {
      resetCssMorph(progressRef, cssDrive, morphRef, hostRef);
    };
  }, [cssDrive, enabled, hostRef, morphRef, progressRef]);

  return progress;
}
