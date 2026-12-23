import { useLayoutEffect, useRef, useState } from "react";
import { NavigationQrScanLine24Icon } from "@alfalab/icons-glyph-26/NavigationQrScanLine24Icon";
import { ChevronLeftLine24Icon } from "@alfalab/icons-glyph-26/ChevronLeftLine24Icon";
import { CrossLine24Icon } from "@alfalab/icons-glyph-26/CrossLine24Icon";

export type HeaderKind = "home" | "inner";

export function MiniAppHeader({ kind, title = "Обзор", bank, onClose }: { kind: HeaderKind; title?: string; bank?: boolean; onClose?: () => void }) {
  const header = useRef<HTMLElement>(null);
  const [compactTitle, setCompactTitle] = useState("");

  useLayoutEffect(() => {
    if (kind !== "inner" || bank) return;
    const body = header.current?.parentElement?.querySelector('[data-name="Body"]');
    const heading = body?.querySelector("[data-sheet-title]");
    if (!body || !heading) return;
    const observer = new IntersectionObserver(([entry]) => {
      const above = entry.rootBounds && entry.boundingClientRect.bottom <= entry.rootBounds.top;
      setCompactTitle(above ? heading.textContent ?? "" : "");
    }, { root: body });
    observer.observe(heading);
    return () => observer.disconnect();
  }, [kind, bank]);

  return (
    <header ref={header} className="mini-header" data-name="Navbar" data-kind={kind}>
      <div className="mini-header__handle" aria-hidden="true" />
      {kind === "home" && <h2>{title}</h2>}
      {onClose ? (
        <button type="button" className="mini-header__action" aria-label="Закрыть Мобайл" onClick={onClose}>
          <CrossLine24Icon />
        </button>
      ) : <span className="mini-header__action" aria-hidden="true">
        {kind === "home" ? <CrossLine24Icon /> : <ChevronLeftLine24Icon />}
      </span>}
      {kind === "inner" && !bank && (
        <div className="mini-header__title" aria-hidden="true">{compactTitle}</div>
      )}
      {bank && kind === "inner" && <>
        <div className="bank-title">{title}<small>Людям, компаниям, в бюджет</small></div>
        <span className="mini-header__action"><NavigationQrScanLine24Icon /></span>
      </>}
    </header>
  );
}
