import type { AnimationSettings } from "../lib/animation";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";

// Ignore changes in scrollTop caused by resizing the sheet or its bottom reserve.
export function useTabBarScrollCollapse(enabled: boolean, rootRef: RefObject<HTMLElement | null>, motion: AnimationSettings) {
  const [collapsed, setCollapsed] = useState(false);
  const timer = useRef(0);
  const { delay, expandAtEnd, locked } = motion;
  useLayoutEffect(() => {
    setCollapsed(false);
    const root = rootRef.current;
    if (!enabled || locked || !root) return;
    let last = 0;
    let limit = 0;
    let travel = 0;
    let target: HTMLElement | null = null;
    let pending: boolean | undefined;
    const schedule = (next: boolean) => {
      if (pending === next && timer.current) return;
      window.clearTimeout(timer.current);
      pending = next;
      if (!delay) setCollapsed(next);
      else timer.current = window.setTimeout(() => {
        timer.current = 0;
        setCollapsed(next);
      }, delay);
    };
    const advance = (delta: number) => {
      if (travel * delta < 0) travel = 0;
      travel += delta;
      if (Math.abs(travel) >= 8) {
        schedule(travel > 0);
        travel = 0;
      }
    };
    const scroll = () => {
      if (!target) return;
      const max = target.scrollHeight - target.clientHeight;
      const top = Math.max(0, Math.min(max, target.scrollTop));
      const delta = top - last;
      const resizedAtEnd = max !== limit && max - top < 2 && limit - last < 2;
      last = top;
      limit = max;
      if (resizedAtEnd) return;
      if (top === 0 || (expandAtEnd && max - top < 2)) {
        travel = 0;
        schedule(false);
      } else advance(delta);
    };
    const wheel = (event: WheelEvent) => {
      if (!expandAtEnd && target && event.deltaY > 0 && target.scrollTop > 0 &&
          target.scrollHeight - target.clientHeight - target.scrollTop < 2) advance(event.deltaY);
    };
    const bind = () => {
      const next = root.querySelector<HTMLElement>(".mobile-screen__scroll-target") ?? root.querySelector<HTMLElement>("[data-name=Body]");
      if (next === target) return;
      target?.removeEventListener("scroll", scroll);
      target = next;
      if (!target) return;
      last = target.scrollTop;
      limit = target.scrollHeight - target.clientHeight;
      target.addEventListener("scroll", scroll);
    };
    bind();
    root.addEventListener("wheel", wheel, { passive: true });
    const observer = new MutationObserver(bind);
    observer.observe(root, { subtree: true, childList: true });
    return () => {
      window.clearTimeout(timer.current);
      observer.disconnect();
      root.removeEventListener("wheel", wheel);
      target?.removeEventListener("scroll", scroll);
    };
  }, [enabled, rootRef, delay, expandAtEnd, locked]);
  return { collapsed: enabled && collapsed, restore: () => { window.clearTimeout(timer.current); timer.current = 0; setCollapsed(false); } };
}
