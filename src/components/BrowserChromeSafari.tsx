import "./BrowserChrome.css";
import { ASSET_PREFIX } from "../lib/assets";

const ASSETS = ASSET_PREFIX;
const IMG_RELOAD = `${ASSETS}/ceb4dd517e8046ac.svg`;
const IMG_SITE_SETTINGS = `${ASSETS}/c20f276c81c94f07.svg`;

type Props = {
  visible?: boolean;
};

/** Нижний обвес Safari из макета SuperApp (web.alfabank.ru). */
export function BrowserChromeSafari({ visible = false }: Props) {
  if (!visible) return null;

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
        <button type="button" className="browser-chrome__safari-btn" aria-label="Вперёд">
          <span className="browser-chrome__safari-chevron" aria-hidden>
            ›
          </span>
        </button>
      </div>
    </div>
  );
}