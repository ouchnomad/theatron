import { useState } from "react";
import { MobileFrame } from "./components/MobileFrame";
import {
  STICKY_FOOTER_VARIANTS,
  type StickyFooterVariantId,
} from "./components/stickyFooterVariants";
import {
  MobileScreen,
  type BrowserChromeKind,
} from "./screens/MobileScreen";
import "./styles/app.css";

export function App() {
  const [tabbarVisible, setTabbarVisible] = useState(true);
  const [tabbarShrinkOnScroll, setTabbarShrinkOnScroll] = useState(false);
  const [footerVisible, setFooterVisible] = useState(true);
  const [footerVariantId, setFooterVariantId] =
    useState<StickyFooterVariantId>("primary-subtitle");
  const [browserChrome, setBrowserChrome] =
    useState<BrowserChromeKind>("none");

  const setSafari = (on: boolean) =>
    setBrowserChrome(on ? "safari" : "none");
  const setChrome = (on: boolean) =>
    setBrowserChrome(on ? "chrome" : "none");

  return (
    <div className="workspace">
      <aside className="workspace__sidebar">
        <h1 className="workspace__title">🎭 Theatron</h1>

        <div className="workspace__controls">
          <p className="workspace__controls-label">Браузерный обвес</p>
          <Toggle
            checked={browserChrome === "safari"}
            onChange={setSafari}
            onLabel="Safari — показан"
            offLabel="Safari — скрыт"
          />
          <div className="workspace__handle-gap" />
          <Toggle
            checked={browserChrome === "chrome"}
            onChange={setChrome}
            onLabel="Chrome — показан"
            offLabel="Chrome — скрыт"
          />
        </div>

        <div className="workspace__controls">
          <p className="workspace__controls-label">TabBarIsland</p>
          <Toggle
            checked={tabbarVisible}
            onChange={setTabbarVisible}
            onLabel="Показан"
            offLabel="Скрыт"
          />

          <div
            className={[
              "workspace__concept",
              tabbarVisible ? "" : "workspace__concept--disabled",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <div className="workspace__concept-head">
              <p className="workspace__concept-title">Сжатие при скролле</p>
              <span className="workspace__concept-badge">концепт</span>
            </div>
            <p className="workspace__concept-desc">
              Как в iOS: скролл вниз — таббар плавно сжимается до 44px, вверх —
              возвращается.
            </p>
            <Toggle
              checked={tabbarShrinkOnScroll}
              onChange={setTabbarShrinkOnScroll}
              onLabel="Включён"
              offLabel="Выключен"
              disabled={!tabbarVisible}
            />
          </div>
        </div>

        <div className="workspace__controls">
          <div className="workspace__concept-head workspace__concept-head--section">
            <p className="workspace__concept-title">Footer</p>
            <span className="workspace__concept-badge">концепт</span>
          </div>
          <p className="workspace__concept-desc">
            Sticky MULTISTEP_FOOTER_INFO над TabBarIsland: 12 вариантов кнопок,
            подписи и navbar, с отступом 8px до таббара.
          </p>
          <Toggle
            checked={footerVisible}
            onChange={setFooterVisible}
            onLabel="Показан"
            offLabel="Скрыт"
          />

          <fieldset
            className="workspace__variants"
            disabled={!footerVisible}
            aria-label="Вариант футера"
          >
            <legend className="workspace__variants-legend">Вариант</legend>
            {STICKY_FOOTER_VARIANTS.map((variant) => (
              <label key={variant.id} className="workspace__variant">
                <input
                  type="radio"
                  name="footer-variant"
                  value={variant.id}
                  checked={footerVariantId === variant.id}
                  onChange={() => setFooterVariantId(variant.id)}
                />
                <span>{variant.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </aside>
      <main className="workspace__preview">
        <MobileFrame>
          <MobileScreen
            tabbarVisible={tabbarVisible}
            tabbarShrinkOnScroll={tabbarShrinkOnScroll}
            footerVisible={footerVisible}
            footerVariantId={footerVariantId}
            browserChrome={browserChrome}
          />
        </MobileFrame>
      </main>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  onLabel,
  offLabel,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  onLabel: string;
  offLabel: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="workspace__handle"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="workspace__handle-track" aria-hidden>
        <span
          className="workspace__handle-thumb"
          data-on={checked ? "" : undefined}
        />
      </span>
      <span className="workspace__handle-text">
        {checked ? onLabel : offLabel}
      </span>
    </button>
  );
}