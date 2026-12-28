import { useLayoutEffect, type RefObject } from "react";

const SCROLL_CLASS = "mobile-screen__scroll-target";

function queryScrollTargets(root: HTMLElement) {
  const app = root.querySelector<HTMLElement>('[data-name="📱 SuperApp"]');
  const sheet = root.querySelector<HTMLElement>('[data-name="Sheet"]');
  const body = root.querySelector<HTMLElement>('[data-name="Body"]');
  const navbar = root.querySelector<HTMLElement>('[data-name="Navbar"]');
  return { app, sheet, body, navbar };
}

function applyScrollLayout(root: HTMLElement) {
  const { app, sheet, body, navbar } = queryScrollTargets(root);
  if (!app || !sheet || !body) return null;

  app.style.boxSizing = "border-box";
  app.style.height = "100%";
  app.style.minHeight = "0";
  app.style.display = "flex";
  app.style.flexDirection = "column";
  app.style.overflow = "hidden";

  sheet.style.flex = "1 1 0";
  sheet.style.minHeight = "0";
  sheet.style.display = "flex";
  sheet.style.flexDirection = "column";
  sheet.style.overflow = "hidden";

  const topbar = root.querySelector<HTMLElement>('[data-name="HostUI: Topbar"]');
  if (topbar) {
    topbar.style.flexShrink = "0";
  }

  if (navbar) {
    navbar.style.flexShrink = "0";
  }

  body.classList.add(SCROLL_CLASS);
  body.style.flex = "1 1 0";
  body.style.minHeight = "0";
  body.style.overflowX = "hidden";
  body.style.overflowY = "auto";
  body.style.cursor = "grab";
  body.style.touchAction = "pan-y";

  return body;
}

/**
 * Фиксирует шапку и включает скролл + перетаскивание ЛКМ по блоку Body.
 */
export function useSuperAppScrollLayout(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let scrollEl: HTMLElement | null = null;

    const relayout = () => {
      scrollEl = applyScrollLayout(root);
    };

    relayout();

    const resizeObserver = new ResizeObserver(relayout);
    const { app, sheet } = queryScrollTargets(root);
    if (app) resizeObserver.observe(app);
    if (sheet) resizeObserver.observe(sheet);

    let dragging = false;
    let startY = 0;
    let startScrollTop = 0;

    const onMouseDown = (event: MouseEvent) => {
      const el = scrollEl ?? root.querySelector<HTMLElement>(`[data-name="Body"]`);
      if (!el) return;
      if (event.button !== 0) return;
      const target = event.target as HTMLElement;
      if (target.closest("button, a, input, textarea, select, label")) return;
      if (!el.contains(target) && target !== el) return;

      dragging = true;
      startY = event.clientY;
      startScrollTop = el.scrollTop;
      scrollEl = el;
      el.classList.add("is-drag-scrolling");
      event.preventDefault();
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!dragging || !scrollEl) return;
      event.preventDefault();
      scrollEl.scrollTop = startScrollTop - (event.clientY - startY);
    };

    const endDrag = () => {
      if (!dragging || !scrollEl) return;
      dragging = false;
      scrollEl.classList.remove("is-drag-scrolling");
    };

    root.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove, { passive: false });
    window.addEventListener("mouseup", endDrag);

    return () => {
      resizeObserver.disconnect();
      root.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", endDrag);
      const body = root.querySelector<HTMLElement>('[data-name="Body"]');
      body?.classList.remove(SCROLL_CLASS, "is-drag-scrolling");
    };
  }, [rootRef]);
}