import { useMemo, useState } from "react";
import { MobileFrame } from "./components/MobileFrame";
import type { StickyFooterBackground, StickyFooterPart } from "./components/StickyFooter";
import { DummyScreen } from "./screens/DummyScreen";
import { MobileScreen } from "./screens/MobileScreen";
import { SduiScreen } from "./screens/SduiScreen";
import { SuperAppScreen } from "./screens/SuperAppScreen";
import {
  FOOTER_TABBAR_GAP,
  FOOTER_TOP_GAP,
  HOST_SIDE_GAP,
  getSafeAreaSupport,
  type BuildVersion,
  type PlatformMode,
  type PlatformSystem,
  type PreviewScenario,
  type Technology,
} from "./screens/insetLayout";
import "./styles/app.css";

const MAX_FOOTER_GAP = 500;
const IOS_HOME_HEIGHT = 34;
const MAX_ANDROID_HOME_HEIGHT = 100;
const DEFAULT_SCREEN = { id: "dummy", label: "Dummy", Component: DummyScreen } as const;
const SCREENS = [
  DEFAULT_SCREEN,
  { id: "main", label: "Главный", Component: SuperAppScreen },
  { id: "sdui", label: "SDUI-Screen", Component: SduiScreen },
] as const;
const BUILD_VERSIONS = [
  { id: "as-is", label: "ASIS" },
  { id: "to-be", label: "TOBE" },
] as const;
const FOOTER_PARTS: readonly { id: StickyFooterPart; label: string }[] = [
  { id: "primary", label: "Primary" },
  { id: "secondary", label: "Secondary" },
  { id: "subtitle", label: "Подпись" },
  { id: "actions", label: "Actions" },
];
const FOOTER_BACKGROUNDS = [
  { id: "solid", label: "Сплошной" },
  { id: "glass", label: "Стекло" },
] as const;
const LEGACY_FOOTER_BACKGROUNDS = [
  { id: "screen", label: "Цвет экрана" },
  { id: "transparent", label: "Прозрачный" },
] as const;
const TECHNOLOGIES: readonly { id: Technology; label: string }[] = [
  { id: "host", label: "Натив" },
  { id: "multistep", label: "Многошаг" },
  { id: "sdui", label: "SDUI" },
  { id: "multistep-sdui", label: "SDUI-шаг многошага" },
];
const PLATFORM_SYSTEMS = [
  { id: "ios", label: "iOS" },
  { id: "android", label: "Android" },
] as const;
const PLATFORM_MODES = [
  { id: "pwa", label: "PWA" },
  { id: "native", label: "Натив" },
  { id: "web", label: "Веб" },
] as const;
const WEB_BROWSERS = { ios: "safari", android: "chrome" } as const;
const VISIBILITY_OPTIONS = [
  { id: "show", label: "Показать" },
  { id: "hide", label: "Скрыть" },
] as const;

type FooterSettings = {
  content: readonly StickyFooterPart[];
  background: (typeof FOOTER_BACKGROUNDS)[number]["id"];
  legacyBackground: (typeof LEGACY_FOOTER_BACKGROUNDS)[number]["id"];
};

const DEFAULT_FOOTERS: Record<Technology, FooterSettings> = {
  host: { content: ["primary"], background: "solid", legacyBackground: "transparent" },
  multistep: { content: ["primary", "subtitle"], background: "solid", legacyBackground: "screen" },
  sdui: { content: ["primary"], background: "solid", legacyBackground: "screen" },
  "multistep-sdui": { content: ["primary"], background: "solid", legacyBackground: "screen" },
};

export function App() {
  const [screen, setScreen] = useState<(typeof SCREENS)[number]>(DEFAULT_SCREEN);
  const [buildVersion, setBuildVersion] = useState<BuildVersion>("as-is");
  const [technology, setTechnology] = useState<Technology>("host");
  const [useBottomSafeArea, setUseBottomSafeArea] = useState(true);
  const [addSafeAreaInsets, setAddSafeAreaInsets] = useState(true);
  const [tabbarVisible, setTabbarVisible] = useState(true);
  const [showHighlights, setShowHighlights] = useState(true);
  const [tabbarGradient, setTabbarGradient] = useState(true);
  const [tabbarShrinkOnScroll, setTabbarShrinkOnScroll] = useState(false);
  const [homeIndicatorVisible, setHomeIndicatorVisible] = useState(true);
  const [androidHomeHeightInput, setAndroidHomeHeightInput] = useState("23");
  const [footerVisible, setFooterVisible] = useState(true);
  const [footerSettings, setFooterSettings] = useState(DEFAULT_FOOTERS);
  const [legacyFooterTopInput, setLegacyFooterTopInput] = useState(String(FOOTER_TOP_GAP));
  const [legacyFooterBottomInput, setLegacyFooterBottomInput] = useState(String(FOOTER_TABBAR_GAP));
  const [footerGapInput, setFooterGapInput] = useState(String(FOOTER_TABBAR_GAP));
  const [platformSystem, setPlatformSystem] = useState<PlatformSystem>("ios");
  const [platformModes, setPlatformModes] = useState<Record<PlatformSystem, PlatformMode>>({
    ios: "pwa",
    android: "pwa",
  });

  const platformMode = platformModes[platformSystem];
  const scenario = useMemo<PreviewScenario>(() => ({
    version: buildVersion,
    system: platformSystem,
    mode: platformMode,
    technology,
    useBottomSafeArea,
    addSafeAreaInsets,
  }), [buildVersion, platformSystem, platformMode, technology, useBottomSafeArea, addSafeAreaInsets]);
  const future = buildVersion === "to-be";
  const safeAreaSupport = getSafeAreaSupport(scenario);
  const multistep = technology === "multistep";
  const contentEndGap = screen.id === "dummy" && future ? 16 : 20;
  const footerTop = future || multistep ? FOOTER_TOP_GAP : px(legacyFooterTopInput, MAX_FOOTER_GAP);
  const footerBottom = multistep ? 20 : px(legacyFooterBottomInput, MAX_FOOTER_GAP);
  const footerGap = multistep ? FOOTER_TABBAR_GAP : px(footerGapInput, MAX_FOOTER_GAP);
  const { content: footerContent, background: footerBackground, legacyBackground } = footerSettings[technology];
  const background: StickyFooterBackground = future
    ? footerBackground
    : multistep ? "screen" : legacyBackground;
  const browserChrome = platformMode === "web" ? WEB_BROWSERS[platformSystem] : "none";
  const { Component: PreviewScreen } = screen;

  const updateFooter = (update: (settings: FooterSettings) => FooterSettings) => {
    setFooterSettings((current) => ({ ...current, [technology]: update(current[technology]) }));
  };

  return (
    <div className="workspace">
      <aside
        className="workspace__sidebar workspace__sidebar--left"
        aria-label="Настройки превью"
      >
        <h1 className="workspace__title">🎭 Theatron</h1>

        <div className="workspace__controls">
          <label className="workspace__controls-label" htmlFor="preview-screen">
            Экран
          </label>
          <select
            className="workspace__select"
            id="preview-screen"
            value={screen.id}
            onChange={(event) => {
              const nextScreen = SCREENS.find(({ id }) => id === event.currentTarget.value);
              if (nextScreen) setScreen(nextScreen);
            }}
          >
            {SCREENS.map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <div className="workspace__safe-area-flags">
            <label>
              <input type="checkbox" checked={showHighlights}
                onChange={(event) => setShowHighlights(event.currentTarget.checked)} />
              <span>Подсветки</span>
            </label>
          </div>
        </div>

        <section className="workspace__controls" aria-labelledby="footer-title">
          <div className="workspace__concept-head workspace__concept-head--section">
            <h2 className="workspace__controls-label" id="footer-title">Футер</h2>
            {future && <span className="workspace__concept-badge">концепт</span>}
          </div>
          <Toggle
            checked={footerVisible}
            onChange={setFooterVisible}
            onLabel="Показан"
            offLabel="Скрыт"
          />

          <fieldset className="workspace__footer-options" disabled={!footerVisible}>
            <legend className="workspace__footer-label">Наполнение</legend>
            <div className="workspace__footer-tags">
              {FOOTER_PARTS.map(({ id, label }) => (
                <label key={id}>
                  <input
                    className="sr-only"
                    type="checkbox"
                    checked={footerContent.includes(id)}
                    onChange={() => updateFooter((current) => ({
                      ...current,
                      content: current.content.includes(id)
                        ? current.content.filter((part) => part !== id)
                        : [...current.content, id],
                    }))}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="workspace__footer-background">
            <p className="workspace__footer-label">Фон</p>
            {future ? (
              <SegmentedControl
                label="Фон"
                name="footer-background"
                options={FOOTER_BACKGROUNDS}
                value={footerBackground}
                onChange={(background) => updateFooter((current) => ({ ...current, background }))}
                disabled={!footerVisible}
              />
            ) : multistep ? (
              <p className="workspace__fixed-option">Цвет экрана</p>
            ) : (
              <SegmentedControl
                label="Фон"
                name="footer-background"
                options={LEGACY_FOOTER_BACKGROUNDS}
                value={legacyBackground}
                onChange={(legacyBackground) => updateFooter((current) => ({ ...current, legacyBackground }))}
                disabled={!footerVisible}
              />
            )}
          </div>

          <fieldset className="workspace__footer-options workspace__numeric-group" disabled={!footerVisible}>
            <legend className="workspace__footer-label">Отступы, px</legend>
            <NumericControl
              label="Сверху"
              value={future || multistep ? String(FOOTER_TOP_GAP) : legacyFooterTopInput}
              max={MAX_FOOTER_GAP}
              onChange={future || multistep ? undefined : setLegacyFooterTopInput}
            />
            {!future && <NumericControl label="По бокам" value={String(HOST_SIDE_GAP)} max={MAX_FOOTER_GAP} />}
            <NumericControl
              label={future && tabbarVisible ? "До таббара" : "Снизу"}
              value={future ? (multistep ? String(FOOTER_TABBAR_GAP) : footerGapInput) :
                (multistep ? String(footerBottom) : legacyFooterBottomInput)}
              max={MAX_FOOTER_GAP}
              onChange={multistep ? undefined : future ? setFooterGapInput : setLegacyFooterBottomInput}
            />
          </fieldset>
        </section>
      </aside>
      <aside
        className="workspace__sidebar workspace__sidebar--right"
        aria-label="Настройки отступов"
      >
        <section
          className="workspace__controls"
          aria-labelledby="technology-title"
        >
          <h2 className="workspace__controls-label" id="technology-title">
            Технология
          </h2>
          <select
            className="workspace__select"
            aria-labelledby="technology-title"
            value={technology}
            onChange={(event) => {
              const next = TECHNOLOGIES.find(({ id }) => id === event.currentTarget.value);
              if (next) setTechnology(next.id);
            }}
          >
            {TECHNOLOGIES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          {safeAreaSupport.use && (
            <div className="workspace__safe-area-flags">
              <label>
                <input type="checkbox" checked={useBottomSafeArea}
                  onChange={(event) => setUseBottomSafeArea(event.currentTarget.checked)} />
                <span>ShouldUseBottomSafeArea</span>
              </label>
              {safeAreaSupport.add && (
                <label>
                  <input type="checkbox" checked={addSafeAreaInsets} disabled={!useBottomSafeArea}
                    onChange={(event) => setAddSafeAreaInsets(event.currentTarget.checked)} />
                  <span>ShouldAddSafeAreaInsets</span>
                </label>
              )}
            </div>
          )}
        </section>

        <section
          className="workspace__controls"
          aria-labelledby="platform-title"
        >
          <h2 className="workspace__controls-label" id="platform-title">
            Платформа
          </h2>
          <SegmentedControl
            label="Операционная система"
            name="platform-system"
            options={PLATFORM_SYSTEMS}
            value={platformSystem}
            onChange={setPlatformSystem}
          />
          <SegmentedControl
            label="Тип приложения"
            name="platform-mode"
            options={PLATFORM_MODES}
            value={platformMode}
            onChange={(mode) => setPlatformModes((current) => ({ ...current, [platformSystem]: mode }))}
          />
        </section>

        <section className="workspace__controls" aria-labelledby="tabbar-title">
          <h2 className="workspace__controls-label" id="tabbar-title">
            Таббар
          </h2>
          <SegmentedControl
            label="Видимость таббара"
            name="tabbar-visibility"
            options={VISIBILITY_OPTIONS}
            value={tabbarVisible ? "show" : "hide"}
            onChange={(value) => setTabbarVisible(value === "show")}
          />
          <Toggle
            checked={tabbarGradient}
            onChange={setTabbarGradient}
            onLabel="Градиент"
            disabled={!tabbarVisible}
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
        </section>

        <section className="workspace__controls" aria-labelledby="home-indicator-title">
          <h2 className="workspace__controls-label" id="home-indicator-title">
            HomeIndicator
          </h2>
          <SegmentedControl
            label="Видимость индикатора Home"
            name="home-indicator-visibility"
            options={VISIBILITY_OPTIONS}
            value={homeIndicatorVisible ? "show" : "hide"}
            onChange={(value) => setHomeIndicatorVisible(value === "show")}
          />
          {platformSystem === "android" && (
            <NumericControl label="Высота зоны, px" value={androidHomeHeightInput}
              max={MAX_ANDROID_HOME_HEIGHT} onChange={setAndroidHomeHeightInput} />
          )}
        </section>
      </aside>
      <main className="workspace__preview" data-highlights={showHighlights}>
        <div className="workspace__preview-stack">
          <SegmentedControl
            label="Версия сборки"
            name="build-version"
            options={BUILD_VERSIONS}
            value={buildVersion}
            onChange={setBuildVersion}
          />
          <MobileFrame deviceLabel={platformSystem === "android" ? "Android" : "iPhone 15"}>
            <MobileScreen
              key={screen.id}
              screenLabel={screen.label}
              startAtEnd={screen.id === "dummy"}
              scenario={scenario}
              tabbarVisible={tabbarVisible}
              tabbarGradient={tabbarGradient}
              tabbarShrinkOnScroll={tabbarShrinkOnScroll}
              footer={footerVisible && footerContent.length > 0
                ? { content: footerContent, background, version: buildVersion, topGap: footerTop,
                  bottomPadding: future ? 0 : footerBottom }
                : null}
              footerGap={footerGap}
              browserChrome={browserChrome}
              contentEndGap={contentEndGap}
              contentSideGap={HOST_SIDE_GAP}
              homeIndicator={{
                visible: homeIndicatorVisible,
                height: platformSystem === "ios" ? IOS_HOME_HEIGHT : px(androidHomeHeightInput, MAX_ANDROID_HOME_HEIGHT),
              }}
            >
              <PreviewScreen />
            </MobileScreen>
          </MobileFrame>
        </div>
      </main>
    </div>
  );
}

function px(value: string, maximum: number) {
  return Math.min(maximum, Math.max(0, Number(value) || 0));
}

function NumericControl({ label, value, max, onChange }: {
  label: string;
  value: string;
  max: number;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="workspace__numeric-control">
      {label}
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        readOnly={!onChange}
        onChange={onChange && ((event) => onChange(event.currentTarget.value))}
        onBlur={onChange && (() => onChange(String(px(value, max))))}
      />
    </label>
  );
}

function SegmentedControl<Value extends string>({
  label,
  name,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  name: string;
  options: readonly { id: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="workspace__segmented-control" aria-label={label} disabled={disabled}>
      {options.map(({ id, label }) => (
        <label key={id}>
          <input
            className="sr-only"
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Toggle({
  checked,
  onChange,
  onLabel,
  offLabel = onLabel,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  onLabel: string;
  offLabel?: string;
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
