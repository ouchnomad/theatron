import "./BrowserChrome.css";
import { ASSET_PREFIX } from "../lib/assets";

const ASSETS = ASSET_PREFIX;
const IMG_RELOAD = `${ASSETS}/ceb4dd517e8046ac.svg`;
const IMG_SITE_SETTINGS = `${ASSETS}/c20f276c81c94f07.svg`;

type Props = { layout: "compact" | "top" | "bottom" };

export function BrowserChromeSafari({ layout }: Props) {
  const address = (
    <div className="browser-chrome__safari-search" data-name="Search Bar">
      <img
        className="browser-chrome__safari-settings"
        src={IMG_SITE_SETTINGS}
        alt=""
        width={15}
        height={18}
      />
      <span className="browser-chrome__safari-url">web.alfabank.ru</span>
      <img
        className="browser-chrome__safari-reload"
        src={IMG_RELOAD}
        alt=""
        width={15}
        height={18}
      />
    </div>
  );

  if (layout !== "compact") {
    return (
      <>
        {layout === "top" && (
          <div className="browser-chrome browser-chrome--top browser-chrome--expanded">{address}</div>
        )}
        <div className="browser-chrome browser-chrome--expanded">
          {layout === "bottom" && address}
          <div className="safari-toolbar" aria-label="Навигация Safari">
            <span aria-label="Назад">‹</span>
            <span aria-label="Вперёд">›</span>
            <svg viewBox="0 0 24 24" aria-label="Поделиться"><path d="M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/></svg>
            <svg viewBox="0 0 24 24" aria-label="Закладки"><path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/></svg>
            <svg viewBox="0 0 24 24" aria-label="Вкладки"><rect x="7" y="2" width="15" height="15" rx="3"/><path d="M4 7Q2 7 2 10v9q0 3 3 3h10q2 0 2-2"/></svg>
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      className="browser-chrome browser-chrome--safari"
      data-name="BrowserChromeSafari"
      data-node-id="35284:175939"
    >
      <div className="browser-chrome__safari-row" data-name="Tabs Mode Compact">
        <button type="button" className="browser-chrome__safari-btn" aria-label="Назад">
          <span className="browser-chrome__safari-chevron" aria-hidden>
            ‹
          </span>
        </button>
        {address}
        <button type="button" className="browser-chrome__safari-btn" aria-label="Вперёд">
          <span className="browser-chrome__safari-chevron" aria-hidden>
            ›
          </span>
        </button>
      </div>
    </div>
  );
}