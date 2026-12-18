import { Segment, SegmentedControl as CoreSegments } from "@alfalab/core-components-segmented-control";
import { Select } from "@alfalab/core-components-select";
import { Switch } from "@alfalab/core-components-switch";
import { Checkbox } from "@alfalab/core-components-checkbox";
import { Tag } from "@alfalab/core-components-tag";
import { NumericControl, px } from "./components/NumericControl";
import { InsetLegend, type InsetMetrics } from "./components/InsetLegend";
import { useEffect, useMemo, useState } from "react";
import { MobileFrame } from "./components/MobileFrame";
import type {
  ReplaceFooterButtonLabelMode,
  StickyFooterBackground,
  StickyFooterPart,
} from "./components/StickyFooter";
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
  { id: "native", label: "Мобайл" },
  { id: "pwa", label: "PWA" },
  { id: "web", label: "Web" },
] as const;
const ADDRESS_POSITIONS = [
  { id: "top", label: "Сверху" },
  { id: "bottom", label: "Снизу" },
] as const;
const SAFARI_LAYOUTS = [{ id: "compact", label: "Компакт" }, ...ADDRESS_POSITIONS] as const;
const BROWSER_THEMES = [
  { id: "light", label: "Светлая" },
  { id: "dark", label: "Тёмная" },
] as const;
const IOS_BROWSERS = [
  { id: "safari", label: "Safari" },
  { id: "chrome", label: "Chrome" },
] as const;
const TABBAR_BACKGROUNDS = [
  { id: "gradient", label: "С градиентом" },
  { id: "none", label: "Без фона" },
] as const;
const TABBAR_TAB_COUNTS = [
  { id: "0", label: "0" },
  { id: "2", label: "2" },
  { id: "3", label: "3" },
  { id: "4", label: "4" },
] as const;
const VISIBILITY_OPTIONS = [
  { id: "show", label: "Показать" },
  { id: "hide", label: "Скрыть" },
] as const;
const REPLACE_FOOTER_LABEL_MODES: readonly {
  id: ReplaceFooterButtonLabelMode;
  label: string;
}[] = [
  { id: "fade", label: "Фейд" },
  { id: "multiline", label: "2 строки" },
];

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
  const [metrics, setMetrics] = useState<InsetMetrics>();
  const [pinnedInsets, setPinnedInsets] = useState<string[]>([]);
  const [hoveredInset, setHoveredInset] = useState<string | null>(null);
  const visibleInsets = hoveredInset ? [...pinnedInsets, hoveredInset] : pinnedInsets;
  const showLayer = metrics && visibleInsets.includes(metrics.layout.insetKind);

  function toggleInset(id: string) {
    setPinnedInsets((pinned) => pinned.includes(id)
      ? pinned.filter((item) => item !== id)
      : [...pinned, id]);
  }

  const [tabbarGradient, setTabbarGradient] = useState(true);
  const [tabbarTabCount, setTabbarTabCount] =
    useState<(typeof TABBAR_TAB_COUNTS)[number]["id"]>("4");
  const [tabbarTrailingButton, setTabbarTrailingButton] = useState(true);
  const tabbarTabCountOptions = tabbarTrailingButton
    ? TABBAR_TAB_COUNTS
    : TABBAR_TAB_COUNTS.filter((option) => option.id !== "0");
  const [tabbarShrinkOnScroll, setTabbarShrinkOnScroll] = useState(false);
  const [tabbarDockOnScroll, setTabbarDockOnScroll] = useState(false);
  const [tabbarReplaceOnScroll, setTabbarReplaceOnScroll] = useState(false);
  const [replaceScrollPrimaryLabel, setReplaceScrollPrimaryLabel] = useState(
    "Оплатить 12 990 ₽ за год",
  );
  const [replaceScrollSecondaryLabel, setReplaceScrollSecondaryLabel] = useState(
    "Изменить способ оплаты",
  );
  const [replaceScrollLabelMode, setReplaceScrollLabelMode] =
    useState<ReplaceFooterButtonLabelMode>("fade");
  const [homeIndicatorVisible, setHomeIndicatorVisible] = useState(true);
  const [androidHomeHeightInput, setAndroidHomeHeightInput] = useState("23");
  const [footerVisible, setFooterVisible] = useState(true);
  const [footerSettings, setFooterSettings] = useState(DEFAULT_FOOTERS);
  const [legacyFooterTopInput, setLegacyFooterTopInput] = useState(String(FOOTER_TOP_GAP));
  const [nativeBottomInput, setNativeBottomInput] = useState("20");
  const [webBottomInput, setWebBottomInput] = useState("8");
  const [standardGap, setStandardGap] = useState(String(FOOTER_TABBAR_GAP));
  const [iosPwaGap, setIosPwaGap] = useState("0");
  const [platformSystem, setPlatformSystem] = useState<PlatformSystem>("ios");
  const [safariLayout, setSafariLayout] = useState<"compact" | "top" | "bottom">("compact");
  const [chromePositions, setChromePositions] = useState<Record<PlatformSystem, "top" | "bottom">>({
    ios: "top", android: "bottom",
  });
  const [browserTheme, setBrowserTheme] = useState<"light" | "dark">("light");
  const [iosBrowser, setIosBrowser] = useState<(typeof IOS_BROWSERS)[number]["id"]>("safari");
  const [platformMode, setPlatformMode] = useState<PlatformMode>("pwa");
  const [contentGaps, setContentGaps] = useState<Record<string, string>>({});
  const [contractInput, setContractInput] = useState<string>();
  const gapKeyFor = (version: BuildVersion) => [screen.id, version, platformSystem, platformMode, technology].join("/");
  const gapKey = gapKeyFor(buildVersion);
  const scenario = useMemo<PreviewScenario>(() => ({
    version: buildVersion,
    system: platformSystem,
    mode: platformMode,
    technology,
    useBottomSafeArea,
    addSafeAreaInsets,
  }), [buildVersion, platformSystem, platformMode, technology, useBottomSafeArea, addSafeAreaInsets]);
  const future = buildVersion === "to-be";
  const tabbarReplaceActive = future && tabbarReplaceOnScroll;

  useEffect(() => {
    if (future) return;
    setTabbarShrinkOnScroll(false);
    setTabbarDockOnScroll(false);
    setTabbarReplaceOnScroll(false);
  }, [future]);
  useEffect(() => {
    if (tabbarTrailingButton || tabbarTabCount !== "0") return;
    setTabbarTabCount("4");
  }, [tabbarTrailingButton, tabbarTabCount]);
  const safeAreaSupport = getSafeAreaSupport(scenario);
  const multistep = technology === "multistep";
  const gapFor = (version: BuildVersion) => contentGaps[gapKeyFor(version)] ??
    (screen.id === "dummy" && version === "to-be" ? "16" : "20");
  const contentInput = gapFor(buildVersion);
  const contentEndGap = px(contentInput, MAX_FOOTER_GAP);
  const footerTop = multistep ? FOOTER_TOP_GAP : px(legacyFooterTopInput, MAX_FOOTER_GAP);
  const legacyFooterBottomInput = platformMode === "native" ? nativeBottomInput : webBottomInput;
  const setLegacyFooterBottomInput = platformMode === "native" ? setNativeBottomInput : setWebBottomInput;
  const footerBottom = multistep ? 20 : px(legacyFooterBottomInput, MAX_FOOTER_GAP);
  const iosPwa = platformSystem === "ios" && platformMode === "pwa";
  const footerGapInput = iosPwa ? iosPwaGap : standardGap;
  const setFooterGapInput = iosPwa ? setIosPwaGap : setStandardGap;
  const defaultGap = iosPwa ? 0 : FOOTER_TABBAR_GAP;
  const footerGap = multistep ? defaultGap : px(footerGapInput, MAX_FOOTER_GAP);
  const gapLabel = tabbarVisible && !iosPwa ? "До таббара" : "Снизу";
  const { content: footerContent, background: footerBackground, legacyBackground } = footerSettings[technology];

  const webBrowser = platformSystem === "ios" ? iosBrowser : "chrome";
  const browserLayout = webBrowser === "safari" ? safariLayout : chromePositions[platformSystem];
  const browserChrome = platformMode === "web" ? webBrowser : "none";
  const { Component: PreviewScreen } = screen;

  const updateFooter = (update: (settings: FooterSettings) => FooterSettings) => {
    setFooterSettings((current) => ({ ...current, [technology]: update(current[technology]) }));
  };

  return (
    <div className="workspace">
      <h1 className="workspace__title"><span aria-hidden="true">Т</span> Theatron</h1>
      <aside
        className="workspace__sidebar workspace__sidebar--left"
        aria-label="Настройки превью"
      >
        <div className="workspace__controls">
          <h2 className="workspace__controls-label">
            Экран
          </h2>
          <Select
            block
            size={40}
            aria-label="Экран"
            selected={screen.id}
            options={SCREENS.map(({ id, label }) => ({ key: id, content: label }))}
            onChange={({ selected }) => {
              const next = SCREENS.find((item) => item.id === selected?.key);
              if (next) setScreen(next);
            }}
          />
        </div>

        <section
          className="workspace__controls"
          aria-labelledby="platform-title"
        >
          <h2 className="workspace__controls-label" id="platform-title">
            Контекст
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
            onChange={setPlatformMode}
          />
        </section>

        {platformMode === "web" && (
          <section className="workspace__controls" aria-labelledby="browser-title">
            <h2 className="workspace__controls-label" id="browser-title">Браузер</h2>
            {platformSystem === "ios" && (
              <SegmentedControl label="Браузер" name="ios-browser" options={IOS_BROWSERS}
                value={iosBrowser} onChange={setIosBrowser} />
            )}
            {webBrowser === "safari" ? (
              <SegmentedControl label="Адресная строка" name="safari-layout" options={SAFARI_LAYOUTS}
                value={safariLayout} onChange={setSafariLayout} />
            ) : (
              <SegmentedControl label="Адресная строка" name="chrome-position" options={ADDRESS_POSITIONS}
                value={chromePositions[platformSystem]}
                onChange={(position) => setChromePositions((current) => ({ ...current, [platformSystem]: position }))} />
            )}
            <SegmentedControl label="Тема браузера" name="browser-theme" options={BROWSER_THEMES}
              value={browserTheme} onChange={setBrowserTheme} />
          </section>
        )}

        <section
          className="workspace__controls"
          aria-labelledby="technology-title"
        >
          <h2 className="workspace__controls-label" id="technology-title">
            Технология
          </h2>
          <Select
            block
            size={40}
            aria-label="Технология"
            selected={technology}
            options={TECHNOLOGIES.map(({ id, label }) => ({ key: id, content: label }))}
            onChange={({ selected }) => {
              const next = TECHNOLOGIES.find((item) => item.id === selected?.key);
              if (next) setTechnology(next.id);
            }}
          />
          {safeAreaSupport.use && (
            <div className="workspace__safe-area-flags">
              <Checkbox size={20} label="ShouldUseBottomSafeArea" checked={useBottomSafeArea}
                onChange={(event) => setUseBottomSafeArea(event.target.checked)} />
              {safeAreaSupport.add && (
                <Checkbox size={20} label="ShouldAddSafeAreaInsets" checked={addSafeAreaInsets}
                  disabled={!useBottomSafeArea} onChange={(event) => setAddSafeAreaInsets(event.target.checked)} />
              )}
            </div>
          )}
        </section>

        <section className="workspace__controls" aria-labelledby="insets-title">
          <h2 className="workspace__controls-label" id="insets-title">Отступы</h2>
          <InsetLegend
            browser={webBrowser}
            metrics={metrics}
            scenario={scenario}
            contentGap={contentEndGap}
            fields={{
              content: { value: contentInput, max: MAX_FOOTER_GAP,
                onChange: (value) => setContentGaps((gaps) => ({ ...gaps, [gapKey]: value })) },
              home: platformSystem === "android" && homeIndicatorVisible ? { value: androidHomeHeightInput,
                max: MAX_ANDROID_HOME_HEIGHT, onChange: setAndroidHomeHeightInput } : undefined,
              contract: { value: contractInput ?? String(Math.round(metrics?.layout.contractInset ?? 0)),
                max: MAX_FOOTER_GAP, onChange: setContractInput },
            }}
            footerFields={multistep ? [] : future ? [
              { label: gapLabel, value: footerGapInput,
                max: MAX_FOOTER_GAP, onChange: setFooterGapInput },
            ] : [
              { label: "Сверху", value: legacyFooterTopInput, max: MAX_FOOTER_GAP, onChange: setLegacyFooterTopInput },
              { label: "Снизу", value: legacyFooterBottomInput, max: MAX_FOOTER_GAP, onChange: setLegacyFooterBottomInput },
            ]}
            pinned={pinnedInsets}
            onHover={setHoveredInset}
            onToggle={toggleInset}
          />
        </section>
      </aside>
      <aside
        className="workspace__sidebar workspace__sidebar--right"
        aria-label="Настройки элементов экрана"
      >
        <section className="workspace__controls" aria-labelledby="footer-title">
          <div className="workspace__concept-head workspace__concept-head--section">
            <h2 className="workspace__controls-label" id="footer-title">Футер</h2>
            {future && <span className="workspace__concept-badge">Эксперимент</span>}
          </div>
          <SegmentedControl
            label="Видимость футера"
            name="footer-visibility"
            options={VISIBILITY_OPTIONS}
            value={footerVisible ? "show" : "hide"}
            onChange={(value) => setFooterVisible(value === "show")}
          />

          {footerVisible && (
            <>
              <fieldset className="workspace__footer-options">
                <legend className="workspace__footer-label">Наполнение</legend>
                <div className="workspace__footer-tags">
                  {FOOTER_PARTS.map(({ id, label }) => (
                    <Tag key={id} size={32} shape="rounded" view="filled"
                      checked={footerContent.includes(id)}
                        onClick={() => updateFooter((current) => ({
                          ...current,
                          content: current.content.includes(id)
                            ? current.content.filter((part) => part !== id)
                            : [...current.content, id],
                        }))}
                    >{label}</Tag>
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
                  />
                )}
              </div>

              <fieldset className="workspace__footer-options workspace__numeric-group">
                <legend className="workspace__footer-label">Отступы, px</legend>
                <NumericControl
                  label="Сверху"
                  value={future || multistep ? String(FOOTER_TOP_GAP) : legacyFooterTopInput}
                  max={MAX_FOOTER_GAP}
                  onChange={future || multistep ? undefined : setLegacyFooterTopInput}
                />
                {!future && <NumericControl label="По бокам" value={String(HOST_SIDE_GAP)} max={MAX_FOOTER_GAP} />}
                <NumericControl
                  label={future ? gapLabel : "Снизу"}
                  value={future ? (multistep ? String(defaultGap) : footerGapInput) :
                    (multistep ? String(footerBottom) : legacyFooterBottomInput)}
                  max={MAX_FOOTER_GAP}
                  onChange={multistep ? undefined : future ? setFooterGapInput : setLegacyFooterBottomInput}
                />
              </fieldset>
            </>
          )}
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
          {tabbarVisible && (
            <>
              <SegmentedControl
                label="Фон таббара"
                name="tabbar-background"
                options={TABBAR_BACKGROUNDS}
                value={tabbarGradient ? "gradient" : "none"}
                onChange={(value) => setTabbarGradient(value === "gradient")}
              />
              <SegmentedControl
                label="Количество табов"
                name="tabbar-tab-count"
                options={tabbarTabCountOptions}
                value={tabbarTabCount}
                onChange={setTabbarTabCount}
              />
              <Toggle
                checked={tabbarTrailingButton}
                onChange={(next) => {
                  setTabbarTrailingButton(next);
                  if (!next && tabbarTabCount === "0") setTabbarTabCount("4");
                }}
                onLabel="Трейл-кнопка"
                offLabel="Трейл-кнопка скрыта"
              />
              {future && (
                <div className="workspace__concept">
                  <div className="workspace__concept-head">
                    <p className="workspace__concept-title">Сжатие при скролле</p>
                    <span className="workspace__concept-badge">Эксперимент</span>
                  </div>
                  <p className="workspace__concept-desc">
                    Как в iOS: скролл вниз — таб 44×36 с пилюлей, трейл 36, отступы 20px.
                    До скролла — как в Storybook DS. Тайминг зависит от числа табов.
                  </p>
                  <Toggle
                    checked={tabbarShrinkOnScroll}
                    onChange={(next) => {
                      setTabbarShrinkOnScroll(next);
                      if (next) {
                        setTabbarDockOnScroll(false);
                        setTabbarReplaceOnScroll(false);
                      }
                    }}
                    onLabel="Включён"
                    offLabel="Выключен"
                  />
                </div>
              )}
              {future && (
                <div className="workspace__concept">
                  <div className="workspace__concept-head">
                    <p className="workspace__concept-title">Сжатие при скролле 2</p>
                    <span className="workspace__concept-badge">Эксперимент</span>
                  </div>
                  <p className="workspace__concept-desc">
                    Скролл вниз — табы схлопываются к активному слева, трейл справа,
                    кнопки футера встают в промежуток, подписи и экшены — отдельным
                    островком сверху.
                  </p>
                  <Toggle
                    checked={tabbarDockOnScroll}
                    onChange={(next) => {
                      setTabbarDockOnScroll(next);
                      if (next) {
                        setTabbarShrinkOnScroll(false);
                        setTabbarReplaceOnScroll(false);
                      }
                    }}
                    onLabel="Включён"
                    offLabel="Выключен"
                  />
                </div>
              )}
              {future && (
                <div className="workspace__concept">
                  <div className="workspace__concept-head">
                    <p className="workspace__concept-title">Сжатие при скролле 3</p>
                    <span className="workspace__concept-badge">Эксперимент</span>
                  </div>
                  <p className="workspace__concept-desc">
                    Скролл вниз — таббар уезжает вниз, футер занимает его место, кнопки
                    primary и secondary сжимаются до 48px.
                  </p>
                  <Toggle
                    checked={tabbarReplaceOnScroll}
                    onChange={(next) => {
                      setTabbarReplaceOnScroll(next);
                      if (next) {
                        setTabbarShrinkOnScroll(false);
                        setTabbarDockOnScroll(false);
                      }
                    }}
                    onLabel="Включён"
                    offLabel="Выключен"
                  />
                  <div className="workspace__concept-fields">
                    <TextControl
                      label="Primary"
                      value={replaceScrollPrimaryLabel}
                      onChange={setReplaceScrollPrimaryLabel}
                      disabled={!tabbarReplaceActive}
                    />
                    <TextControl
                      label="Secondary"
                      value={replaceScrollSecondaryLabel}
                      onChange={setReplaceScrollSecondaryLabel}
                      disabled={!tabbarReplaceActive}
                    />
                    <SegmentedControl
                      label="Длинный текст в кнопках"
                      name="replace-footer-label-mode"
                      options={REPLACE_FOOTER_LABEL_MODES}
                      value={replaceScrollLabelMode}
                      onChange={setReplaceScrollLabelMode}
                    />
                  </div>
                </div>
              )}
            </>
          )}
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
          {platformSystem === "android" && homeIndicatorVisible && (
            <NumericControl label="Высота зоны, px" value={androidHomeHeightInput}
              max={MAX_ANDROID_HOME_HEIGHT} onChange={setAndroidHomeHeightInput} />
          )}
        </section>
      </aside>
      <main className="workspace__preview" data-visible-insets={visibleInsets.join(" ")} data-show-layer={showLayer}>
        <div className="version-carousel" aria-label="Версия сборки" data-browser-theme={browserTheme}>
          {BUILD_VERSIONS.map(({ id: version, label }) => {
            const active = version === buildVersion;
            const isFuture = version === "to-be";
            const background: StickyFooterBackground = isFuture
              ? footerBackground
              : multistep ? "screen" : legacyBackground;
            const replaceActive = isFuture && tabbarReplaceOnScroll;
            return (
              <div key={version} className="version-slide" data-active={active} data-version={version}>
                <div className="version-device" inert={!active}>
                  <MobileFrame deviceLabel={platformSystem === "android" ? "Android" : "iPhone 15"}>
                    <MobileScreen
                      key={screen.id}
                      onMetrics={active ? setMetrics : undefined}
                      contractOverride={contractInput === undefined ? undefined : px(contractInput, MAX_FOOTER_GAP)}
                      screenLabel={screen.label}
                      startAtEnd={screen.id === "dummy"}
                      scenario={active ? scenario : { ...scenario, version }}
                      tabbarVisible={tabbarVisible}
                      tabbarGradient={tabbarGradient}
                      tabbarShrinkOnScroll={isFuture && tabbarShrinkOnScroll}
                      tabbarDockOnScroll={isFuture && tabbarDockOnScroll}
                      tabbarReplaceOnScroll={replaceActive}
                      tabbarTabCount={Number(tabbarTabCount)}
                      tabbarTrailingButton={tabbarTrailingButton}
                      footer={footerVisible && footerContent.length > 0
                        ? {
                            content: footerContent,
                            background,
                            version,
                            topGap: isFuture ? FOOTER_TOP_GAP : footerTop,
                            bottomPadding: isFuture ? 0 : footerBottom,
                            ...(replaceActive
                              ? {
                                  primaryLabel: replaceScrollPrimaryLabel,
                                  secondaryLabel: replaceScrollSecondaryLabel,
                                  replaceLabelMode: replaceScrollLabelMode,
                                }
                              : {}),
                          }
                        : null}
                      footerGap={footerGap}
                      browserChrome={browserChrome}
                      browserLayout={browserLayout}
                      contentEndGap={px(gapFor(version), MAX_FOOTER_GAP)}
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
                {active ? (
                  <span className="version-label" aria-current="true">{label}</span>
                ) : (
                  <button className="version-switch" aria-label={`Перейти к ${label}`}
                    onClick={() => setBuildVersion(version)}>
                    <span>{isFuture ? "TOBE →" : "← ASIS"}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function TextControl({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="workspace__text-control">
      {label}
      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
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
}: {
  label: string;
  name: string;
  options: readonly { id: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <div className="workspace__segmented-control" role="group" aria-label={label}>
      <CoreSegments
        selectedId={value}
        dataTestId={name}
        shape="rounded"
        size={32}
        onChange={(id) => {
          const option = options.find((item) => item.id === id);
          if (option) onChange(option.id);
        }}
      >
        {options.map(({ id, label }) => <Segment key={id} id={id} title={label} />)}
      </CoreSegments>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  onLabel,
  offLabel = onLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  onLabel: string;
  offLabel?: string;
}) {
  return (
    <Switch size={20} checked={checked}
      label={checked ? onLabel : offLabel} onChange={(event) => onChange(event.target.checked)} />
  );
}
