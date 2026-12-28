import { MiniApps } from "./screens/MiniApps";
import { defaultMotion, ranges, type Parameter, type AnimationSettings } from "./lib/animation";
import { Segment, SegmentedControl as CoreSegments } from "@alfalab/core-components-segmented-control";
import { Input } from "@alfalab/core-components-input";
import { Select } from "@alfalab/core-components-select";
import { Switch } from "@alfalab/core-components-switch";
import { Checkbox } from "@alfalab/core-components-checkbox";
import { Tag } from "@alfalab/core-components-tag";
import { NumericControl, px } from "./components/NumericControl";
import { InsetLegend, type InsetMetrics } from "./components/InsetLegend";
import { useEffect, useMemo, useState } from "react";
import { MobileFrame } from "./components/MobileFrame";
import { DEFAULT_SUBTITLE, type StickyFooterBackground, type StickyFooterPart } from "./components/StickyFooter";
import { DummyScreen } from "./screens/DummyScreen";
import { MobileScreen } from "./screens/MobileScreen";
import { SduiScreen } from "./screens/SduiScreen";
import { MobileTransition } from "./screens/MobileTransition";
import { Dashboard } from "./screens/Dashboard";
import { BankScreen, CarScreen, ConfirmationScreen, InternationalScreen, PolicyScreen } from "./screens/ExampleScreens";
import {
  FOOTER_TABBAR_GAP,
  FOOTER_TOP_GAP,
  HOST_SIDE_GAP,
  getSafeAreaSupport,
  type BuildVersion,
  type PreviewScenario,
  type Technology,
} from "./screens/insetLayout";
import "./styles/app.css";
import "./styles/viewer.css";
import { preview, useScenario, type Scenario, type FooterSettings } from "./lib/scenario";
import { Share, useViewer } from "./components/PreviewControls";

const MAX_FOOTER_GAP = 500;
const IOS_HOME_HEIGHT = 34;
const MAX_ANDROID_HOME_HEIGHT = 100;
const DEFAULT_SCREEN = { id: "dummy", label: "Dummy", Component: DummyScreen } as const;
const SCREENS = [
  DEFAULT_SCREEN,
  { id: "main", label: "Главный", Component: Dashboard },
  { id: "transition", label: "Переход с Главного", Component: Dashboard },
  { id: "miniapps", label: "Переход между миниапами", Component: MiniApps },
  { id: "car", label: "Ваш авто", Component: CarScreen },
  { id: "policy", label: "Защита от мошенников 1", Component: PolicyScreen },
  { id: "confirmation", label: "Защита от мошенников 2", Component: ConfirmationScreen },
  { id: "international", label: "Международные переводы", Component: InternationalScreen },
  { id: "bank", label: "Перевод по реквизитам", Component: BankScreen },
  { id: "sdui", label: "SDUI-Screen", Component: SduiScreen },
] as const;
const SCREEN_BUTTONS: Record<string, string> = {
  car: "Продолжить", policy: "Выбрать", confirmation: "Оплатить 399 ₽", bank: "Перевести",
};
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
const SHEET_POSITIONS = [
  { id: "auto", label: "Авто" },
  { id: "fullsize", label: "Fullsize" },
  { id: "minimized", label: "Minimized" },
] as const;
const HEADER_TYPES = [
  { key: "home", content: "Главная миниапа" },
  { key: "inner", content: "Внутренняя миниапа" },
];
const SURFACES = [
  { key: "surface", content: "SuperApp-Surface-Bg-Primary" },
  { key: "base", content: "Base-BG-Primary" },
];
const DARK_HEADERS = [...SURFACES, { key: "gradient", content: "Градиент" }];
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
const SCROLL_MODES = [
  { key: "none", content: "Без изменений" },
  { key: "minimize", content: "Минимизировать" },
  { key: "hide", content: "Скрыть вниз" },
  { key: "staged", content: "Поэтапный" },
  { key: "shrink", content: "Сжать вкладки" },
];

const DEFAULT_FOOTERS: Record<Technology, FooterSettings> = {
  host: { content: ["primary", "secondary", "subtitle"], background: "solid", legacyBackground: "transparent" },
  multistep: { content: ["primary", "subtitle"], background: "solid", legacyBackground: "screen" },
  sdui: { content: ["primary"], background: "solid", legacyBackground: "screen" },
  "multistep-sdui": { content: ["primary"], background: "solid", legacyBackground: "screen" },
};

const classicMenu = new URLSearchParams(window.location.search).get("menu") === "classic";

const defaults: Scenario = {
  screenId: DEFAULT_SCREEN.id,
  theme: "light",
  headerColor: "surface",
  bodyColor: undefined,
  transitionColors: {
    first: { header: "surface", body: "surface" },
    second: { header: "base", body: "base" },
  },
  sheetModes: {
    "as-is": "auto", "to-be": "auto",
  },
  headers: { dummy: "home", sdui: "inner" },
  buildVersion: "to-be",
  technology: "host",
  useBottomSafeArea: true,
  addSafeAreaInsets: true,
  tabbarVisible: true,
  tabbarGradient: true,
  animations: {},
  scrollMode: "none", separateTrail: false, minimizeKeepBoth: true, unifiedFooter: false, verticalButtons: false, keepBoth: false,
  tabbarTabCount: "4", tabbarTrailingButton: true,

  chromePositions: { ios: "top", android: "bottom" },
  homeIndicatorVisible: true,
  androidHomeHeightInput: "23",
  footerVisible: true,
  footerSettings: DEFAULT_FOOTERS,
  legacyFooterTopInput: String(FOOTER_TOP_GAP),
  nativeBottomInput: "20",
  webBottomInput: "8",
  standardGap: String(FOOTER_TABBAR_GAP),
  iosPwaGap: "0",
  platformSystem: "ios",
  addressLayout: "compact",
  browserTheme: "light",
  iosBrowser: "safari",
  platformMode: "pwa",
  contentGaps: {},
  contractInput: undefined,
};

export function App() {
  const { field, link } = useScenario(defaults);
  const viewer = useViewer();
  const [simulate, setSimulate] = useState(false);
  const device = preview && !simulate;
  const [screenId, setScreen] = field("screenId");
  const screen = SCREENS.find(item => item.id === screenId) ?? DEFAULT_SCREEN;
  const miniApps = screen.id === "miniapps";
  const transition = screen.id === "transition" || miniApps;
  const [miniTab, setMiniTab] = useState<"money" | "payments">("money");
  const payments = miniApps && miniTab === "payments";
  const [transitionColors, setTransitionColors] = field("transitionColors");
  const [theme, setTheme] = field("theme");
  const firstHeader = theme === "dark"
    ? transitionColors.firstDarkHeader ?? transitionColors.first.header
    : transitionColors.first.header;
  const secondSheet = theme === "dark"
    ? { ...transitionColors.second, header: transitionColors.darkHeader ??
        (transitionColors.gradient === false ? transitionColors.second.header : "gradient") }
    : transitionColors.second;
  const [headerColor, setHeaderColor] = field("headerColor");
  const [bodyColor, setBodyColor] = field("bodyColor");
  const [sheetModes, setSheetModes] = field("sheetModes");
  const [headers, setHeaders] = field("headers");
  const [compare, setCompare] = useState(false);
  const [buildVersion, setBuildVersion] = field("buildVersion");
  const [technology, setTechnology] = field("technology");
  const [useBottomSafeArea, setUseBottomSafeArea] = field("useBottomSafeArea");
  const [addSafeAreaInsets, setAddSafeAreaInsets] = field("addSafeAreaInsets");
  const [tabbarVisible, setTabbarVisible] = field("tabbarVisible");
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

  const [tabbarGradient, setTabbarGradient] = field("tabbarGradient");
  const [homeIndicatorVisible, setHomeIndicatorVisible] = field("homeIndicatorVisible");
  const [androidHomeHeightInput, setAndroidHomeHeightInput] = field("androidHomeHeightInput");
  const [footerVisible, setFooterVisible] = field("footerVisible");
  const [footerSettings, setFooterSettings] = field("footerSettings");
  const [legacyFooterTopInput, setLegacyFooterTopInput] = field("legacyFooterTopInput");
  const [nativeBottomInput, setNativeBottomInput] = field("nativeBottomInput");
  const [webBottomInput, setWebBottomInput] = field("webBottomInput");
  const [standardGap, setStandardGap] = field("standardGap");
  const [iosPwaGap, setIosPwaGap] = field("iosPwaGap");
  const [platformSystem, setPlatformSystem] = field("platformSystem");
  const [addressLayout, setAddressLayout] = field("addressLayout");
  const [browserTheme, setBrowserTheme] = field("browserTheme");
  const [iosBrowser, setIosBrowser] = field("iosBrowser");
  const [platformMode, setPlatformMode] = field("platformMode");
  const [contentGaps, setContentGaps] = field("contentGaps");
  const [contractInput, setContractInput] = field("contractInput");
  const { content: footerContent, background: footerBackground, legacyBackground, primaryLabel = SCREEN_BUTTONS[screen.id] ?? "Label", secondaryLabel, subtitleText = DEFAULT_SUBTITLE } = footerSettings[technology];
  const absoluteFooter = technology !== "multistep" && footerVisible && footerContent.length > 0;
  const gapKeyFor = (version: BuildVersion) => [screen.id, version, platformSystem, platformMode, technology, absoluteFooter].join("/");
  const [tabbarTabCount, setTabbarTabCount] = field("tabbarTabCount");
  const [tabbarTrailingButton, setTabbarTrailingButton] = field("tabbarTrailingButton");
  const [chromePositions, setChromePositions] = field("chromePositions");
  const tabbarTabCountOptions = tabbarTrailingButton
    ? TABBAR_TAB_COUNTS
    : TABBAR_TAB_COUNTS.filter((option) => option.id !== "0");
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
  const [animations, setAnimations] = field("animations");
  const [scrollMode, setScrollMode] = field("scrollMode");
  const [separateTrail, setSeparateTrail] = field("separateTrail");
  const [unifiedFooter, setUnifiedFooter] = field("unifiedFooter");
  const [verticalButtons, setVerticalButtons] = field("verticalButtons");
  const [keepBoth, setKeepBoth] = field(scrollMode === "minimize" ? "minimizeKeepBoth" : "keepBoth");
  const pair = footerContent.includes("primary") && footerContent.includes("secondary");
  const foldSecondary = pair && (verticalButtons || !keepBoth);
  const dots = footerVisible && foldSecondary;
  const motionKey = scrollMode === "minimize" && dots ? "ellipsis" : scrollMode;
  const motion = animations[motionKey] ?? defaultMotion;
  const updateMotion = (patch: Partial<AnimationSettings>) => setAnimations(prev => ({
    ...prev, [motionKey]: { ...(prev[motionKey] ?? defaultMotion), ...patch },
  }));
  const parameters: Parameter[] = ["delay", "collapseMs", "expandMs"];
  if (scrollMode === "shrink") {
    if (tabbarTabCount !== "0") parameters.push("tabHeight", "compactSlot");
    if (tabbarTrailingButton) parameters.push("compactFab");
  } else {
    if (scrollMode === "staged") {
      parameters.push("compactTab", "gap");
      if (footerVisible && footerContent.length) parameters.push("exitExtra");
    }
    if (scrollMode === "hide") parameters.push("tabbarScale", "hideExtra");
    if (scrollMode === "minimize") {
      const hasSlot = !dots || (tabbarTrailingButton && (separateTrail || tabbarTabCount === "0"));
      if (hasSlot) parameters.push("compactTab");
      if (hasSlot && footerVisible && footerContent.length) parameters.push("gap");
      if (dots && tabbarTabCount !== "0") parameters.push("exitExtra");
    }
    if (footerVisible && footerContent.some(part => part === "primary" || part === "secondary")) parameters.push("buttonHeight");
    if (dots) parameters.push("moreSize");
  }
  const slider = (key: Parameter) => {
    const [title, min, limit, step, unit] = ranges[key];
    const label = key === "exitExtra" && scrollMode === "staged" ? "Запас уезда кусков" : title;
    const max = key === "buttonHeight" && (scrollMode === "hide" || scrollMode === "staged") ? 56 : limit;
    return (
      <label key={key} className="workspace__slider">
        {label}<span>{motion[key]} {unit}</span>
        <input type="range" min={min} max={max} step={step} value={motion[key]}
          aria-label={label} aria-valuetext={motion[key] + " " + unit}
          onChange={event => updateMotion({ [key]: event.currentTarget.valueAsNumber })} />
      </label>
    );
  };
  const compact = tabbarVisible && (scrollMode === "minimize" || scrollMode === "hide" || scrollMode === "staged");

  useEffect(() => {
    if (tabbarTrailingButton || tabbarTabCount !== "0") return;
    setTabbarTabCount("4");
  }, [tabbarTrailingButton, tabbarTabCount]);
  const safeAreaSupport = getSafeAreaSupport(scenario);
  const multistep = technology === "multistep";
  const multistepBackground = platformMode === "native" ? "screen"
    : footerContent.includes("subtitle") ? "white" : "transparent";
  const defaultContentGap = (version: BuildVersion) => screen.id === "dummy" && version === "to-be" ? 16 : 20;
  const maxContentGap = !multistep ? 2000 : MAX_FOOTER_GAP;
  const overrideFor = (version: BuildVersion) => {
    const value = contentGaps[gapKeyFor(version)];
    return value === undefined ? undefined : px(value, maxContentGap);
  };
  const contentInput = contentGaps[gapKey] ?? String(defaultContentGap(buildVersion) + (metrics?.layout.contentReserve ?? 0));
  const contentEndGap = px(contentInput, maxContentGap);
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


  const webBrowser = platformSystem === "ios" ? iosBrowser : "chrome";
  const browserLayout = webBrowser === "chrome" ? chromePositions[platformSystem] : addressLayout;
  const browserChrome = platformMode === "web" ? webBrowser : "none";
  const { Component: PreviewScreen } = screen;

  const updateFooter = (update: (settings: FooterSettings) => FooterSettings) => {
    setFooterSettings((current) => ({ ...current, [technology]: update(current[technology]) }));
  };

  return (
    <div className="workspace" data-viewer={preview} data-device={device} data-menu={classicMenu ? "classic" : "cards"}>
      <h1 className="workspace__title"><span aria-hidden="true">Т</span> Theatron</h1>
      {preview && !viewer.open && <button className="viewer-hint" data-visible={viewer.hint}
        onClick={() => viewer.setOpen(true)}>Настройки · долгое нажатие одним пальцем или нажмите Esc</button>}
      <div className="viewer-settings" data-open={viewer.open}>
      {preview && <div className="viewer-head">
        <button className="preview-action" onClick={() => viewer.setOpen(false)}>Вернуться к просмотру</button>
        <label><input type="checkbox" checked={simulate} onChange={e => setSimulate(e.target.checked)} /> Симуляция панелей и Home</label>
      </div>}
      <aside
        className="workspace__sidebar workspace__sidebar--left"
        aria-label="Настройки превью"
      >
        <Share link={link} />
        <div className="workspace__controls workspace__footer-tags" role="group" aria-label="Версии превью">
          {BUILD_VERSIONS.map(({ id, label }) => (
            <Tag key={id} size={32} shape="rounded" view="filled"
              checked={compare || id === buildVersion}
              aria-pressed={compare || id === buildVersion}
              onClick={() => {
                if (preview) setBuildVersion(id);
                else if (compare) {
                  setBuildVersion(id === "as-is" ? "to-be" : "as-is");
                  setCompare(false);
                } else if (id !== buildVersion) {
                  setCompare(true);
                }
              }}
            >{label}</Tag>
          ))}
        </div>
        <div className="workspace__controls">
          <h2 className="workspace__controls-label">
            Экран
          </h2>
          <Select preventFlip={false}
            block
            size={40}
            aria-label="Экран"
            selected={screen.id}
            options={SCREENS.map(({ id, label }) => ({ key: id, content: label }))}
            onChange={({ selected }) => {
              const next = SCREENS.find((item) => item.id === selected?.key);
              if (next && next.id !== screen.id) {
                setMiniTab("money");
                setScreen(next.id);
              }
            }}
          />
          <div className="workspace__footer-options">
            <SegmentedControl label="Тема экрана" name="screen-theme" options={BROWSER_THEMES}
              value={theme} onChange={setTheme} />
          </div>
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
                value={addressLayout} onChange={setAddressLayout} />
            ) : (
              <SegmentedControl label="Адресная строка" name="chrome-position" options={ADDRESS_POSITIONS}
                value={chromePositions[platformSystem]} onChange={position => setChromePositions(current => ({ ...current, [platformSystem]: position }))} />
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
          <Select preventFlip={false}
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
              content: { value: contentInput, max: maxContentGap,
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
        {transition ? (["first", "second"] as const).map((page, index) => (
          <section className="workspace__controls" key={page} aria-labelledby={page}>
            <h2 className="workspace__controls-label" id={page}>Шторка экран {index + 1}</h2>
            {(["header", "body"] as const).map(part => {
              const darkHeader = theme === "dark" && part === "header";
              const headerKey = page === "first" ? "firstDarkHeader" : "darkHeader";
              const selectedHeader = page === "first" ? firstHeader : secondSheet.header;
              const label = part === "header" ? "Фон хедера" : "Фон контента";
              return (
                <div className="workspace__footer-options" key={part}>
                  <div className="workspace__footer-label">{label}</div>
                  <Select preventFlip={false} block size={40} aria-label={label} options={darkHeader ? DARK_HEADERS : SURFACES}
                    selected={part === "header" ? selectedHeader : transitionColors[page].body} onChange={({ selected }) => {
                      if (!selected) return;
                      if (darkHeader) {
                        setTransitionColors(current => ({ ...current, [headerKey]: String(selected.key) }));
                        return;
                      }
                      setTransitionColors(current => ({
                        ...current,
                        [page]: { ...current[page], [part]: String(selected.key) },
                      }));
                    }} />
                </div>
              );
            })}
          </section>
        )) : <>
        <section className="workspace__controls" aria-labelledby="sheet-title">
          <h2 className="workspace__controls-label" id="sheet-title">Шторка</h2>
          <SegmentedControl label="Положение шторки" name="sheet-position" options={SHEET_POSITIONS}
            value={sheetModes[buildVersion]}
            onChange={(mode) => setSheetModes((current) => ({ ...current, [buildVersion]: mode }))} />
          {screen.id !== "main" && (
            <div className="workspace__footer-options">
              <div className="workspace__footer-label">Контент хедера</div>
              <Select preventFlip={false} block size={40} aria-label="Контент хедера" options={HEADER_TYPES}
              selected={(headers[screen.id] ?? "inner")} onChange={({ selected }) => {
                const kind = selected?.key;
                if (kind === "home" || kind === "inner") {
                  setHeaders((current) => ({ ...current, [screen.id]: kind }));
                }
              }} />
            </div>
          )}
          {[
            { label: "Фон хедера", value: headerColor, set: setHeaderColor },
            { label: "Фон контента", value: bodyColor ?? (screen.id === "main" ? "surface" : "base"), set: setBodyColor },
          ].map(({ label, value, set }) => (
            <div className="workspace__footer-options" key={label}>
              <div className="workspace__footer-label">{label}</div>
              <Select preventFlip={false} block size={40} aria-label={label} options={SURFACES} selected={value}
                onChange={({ selected }) => { if (selected) set(String(selected.key)); }} />
            </div>
          ))}
        </section>

        {future && tabbarVisible && (
          <section className="workspace__controls" aria-labelledby="scroll-title">
            <h2 className="workspace__controls-label" id="scroll-title">При скролле</h2>
            <div className="workspace__footer-label">Таббар</div>
            <Select preventFlip={false} block size={40} aria-label="Таббар при скролле" options={SCROLL_MODES}
              selected={scrollMode} onChange={({ selected }) => {
                const key = selected?.key;
                if (key === "none" || key === "staged" || key === "shrink" || key === "minimize" || key === "hide") setScrollMode(key);
              }} />
            {scrollMode === "minimize" && footerVisible && footerContent.length > 0 && (!foldSecondary || (tabbarTrailingButton && (separateTrail || tabbarTabCount === "0"))) && (
              <div className="workspace__footer-options">
                <div className="workspace__footer-label">Подложка футера и таббара</div>
                <SegmentedControl label="Подложка при скролле" name="footer-group"
                  options={[{ id: "split", label: "Раздельная" }, { id: "joined", label: "Общая" }]}
                  value={unifiedFooter ? "joined" : "split"} onChange={v => setUnifiedFooter(v === "joined")} />
              </div>
            )}
            {scrollMode === "minimize" && tabbarTrailingButton && tabbarTabCount !== "0" && (
              <div className="workspace__footer-options">
                <div className="workspace__footer-label">Трейл-кнопка</div>
                <SegmentedControl label="Трейл при минимизации" name="trail-mode"
                  options={[{ id: "one", label: "В одну кнопку" }, { id: "two", label: "Справа" }]}
                  value={separateTrail ? "two" : "one"} onChange={v => setSeparateTrail(v === "two")} />
              </div>
            )}
            {compact && footerVisible && footerContent.length > 0 && (
              <>
                {pair && (
                  <div className="workspace__footer-options">
                    <div className="workspace__footer-label">Кнопки футера</div>
                    {verticalButtons ? (
                      <p className="workspace__fixed-option">Кнопки встанут в ряд, Secondary свернётся в кружок.</p>
                    ) : (
                      <SegmentedControl label="Кнопки при скролле" name="buttons-scroll"
                        options={scrollMode === "minimize"
                          ? [{ id: "both", label: "Оставить обе" }, { id: "fold", label: "Secondary → …" }]
                          : [{ id: "fold", label: "Secondary → …" }, { id: "both", label: "Оставить обе" }]}
                        value={keepBoth ? "both" : "fold"} onChange={v => setKeepBoth(v === "both")} />
                    )}
                  </div>
                )}
              </>
            )}
            {scrollMode !== "none" && (
              <details className="workspace__animation">
                <summary>Параметры анимации</summary>
                {parameters.map(slider)}
                <Toggle checked={motion.expandAtEnd} onLabel="Раскрытие в конце страницы"
                  onChange={expandAtEnd => updateMotion({ expandAtEnd })} />
                <Toggle checked={motion.locked} onLabel="Кадр зафиксирован" offLabel="Зафиксировать кадр"
                  onChange={locked => updateMotion({ locked })} />
                {motion.locked && slider("progress")}
                <button type="button" onClick={() => updateMotion(defaultMotion)}>Сбросить анимацию</button>
              </details>
            )}
          </section>
        )}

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
                {FOOTER_PARTS.map(({ id, label }) => {
                  if (id === "actions" || !footerContent.includes(id)) return null;
                  const field = { primary: "primaryLabel", secondary: "secondaryLabel", subtitle: "subtitleText" }[id];
                  return (
                    <div className="workspace__footer-options" key={id}>
                      <label className="workspace__footer-label" htmlFor={field}>{id === "subtitle" ? "Текст подписи" : `Текст ${label}`}</label>
                      <Input block id={field} size={40} clear={false} autoComplete="off"
                        value={{ primary: primaryLabel, secondary: secondaryLabel ?? "Label", subtitle: subtitleText }[id]}
                        onChange={(event) => {
                          const value = event.target.value;
                          updateFooter((current) => ({ ...current, [field]: value }));
                        }} />
                    </div>
                  );
                })}
              </fieldset>

              {future && pair && <div className="workspace__footer-options">
                <div className="workspace__footer-label">Расположение кнопок</div>
                <SegmentedControl label="Расположение кнопок" name="buttons-direction"
                  options={[{id:"row",label:"В ряд"},{id:"column",label:"В столбец"}]}
                  value={verticalButtons ? "column" : "row"} onChange={v => setVerticalButtons(v === "column")} />
              </div>}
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
                  <p className="workspace__fixed-option">
                    {{ screen: "Цвет экрана", white: "Белый", transparent: "Прозрачный" }[multistepBackground]}
                  </p>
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
        </>}
      </aside>
      </div>
      <main inert={preview && viewer.open} className="workspace__preview" data-visible-insets={visibleInsets.join(" ")} data-show-layer={showLayer}>
        <div className="version-list" data-compare={compare} aria-label="Версия сборки" data-browser-theme={browserTheme}>
          {BUILD_VERSIONS.map(({ id: version, label }) => {
            const active = version === buildVersion;
            if (!compare && !active) return null;
            const isFuture = version === "to-be";
            const background: StickyFooterBackground = isFuture
              ? footerBackground
              : multistep ? multistepBackground : legacyBackground;

            return (
              <div key={version} className="version-slide" data-active={active} data-version={version}
                onPointerDown={() => setBuildVersion(version)}>
                <div className="version-device">
                  <MobileFrame deviceLabel={platformSystem === "android" ? "Android" : "iPhone 15"}>
                    <MobileScreen
                      key={screen.id}
                      main={transition || screen.id === "main"}
                      sheetMode={transition ? "minimized" : sheetModes[version]}
                      theme={theme}
                      headerColor={payments ? secondSheet.header : transition ? firstHeader : headerColor}
                      bodyColor={payments ? secondSheet.body : transition ? transitionColors.first.body : bodyColor ?? (screen.id === "main" ? "surface" : "base")}
                      onMetrics={active ? setMetrics : undefined}
                      contractOverride={contractInput === undefined ? undefined : px(contractInput, MAX_FOOTER_GAP)}
                      screenLabel={screen.label}
                      startAtEnd={screen.id === "dummy"}
                      scenario={active ? scenario : { ...scenario, version }}
                      tabbarVisible={miniApps || (!transition && tabbarVisible)}
                      miniNavigation={miniApps ? { active: miniTab, select: setMiniTab } : undefined}
                      tabbarGradient={miniApps || tabbarGradient}
                      motion={motion}
                      scrollMode={!transition && isFuture && tabbarVisible ? scrollMode : "none"}
                      separateTrail={separateTrail}
                      unifiedFooter={unifiedFooter}
                      tabbarTabCount={miniApps ? 4 : Number(tabbarTabCount)}
                      tabbarTrailingButton={!miniApps && tabbarTrailingButton}
                      footer={!transition && footerVisible && footerContent.length > 0
                        ? {
                            content: footerContent, primaryLabel, secondaryLabel, subtitleText,
                            background,
                            version,
                            topGap: isFuture ? FOOTER_TOP_GAP : footerTop,
                            bottomPadding: isFuture ? 0 : footerBottom,
                            verticalButtons: isFuture && verticalButtons,
                            foldSecondary,
                          }
                        : null}
                      footerGap={footerGap}
                      browserChrome={device ? "none" : browserChrome}
                      browserLayout={browserLayout}
                      defaultContentGap={defaultContentGap(version)}
                      contentGapOverride={overrideFor(version)}
                      contentSideGap={HOST_SIDE_GAP}
                      homeIndicator={{
                        visible: !transition && !device && homeIndicatorVisible,
                        height: transition ? 0 : device ? viewer.bottom : platformSystem === "ios" ? IOS_HOME_HEIGHT : px(androidHomeHeightInput, MAX_ANDROID_HOME_HEIGHT),
                      }}
                    >
                      {miniApps ? <MiniApps payments={payments} /> : transition
                        ? <MobileTransition colors={secondSheet} />
                        : <PreviewScreen headerKind={headers[screen.id] ?? "inner"} />}
                    </MobileScreen>
                  </MobileFrame>
                </div>
                {compare ? (
                  <button className="version-label" aria-pressed={active}
                    title={`Настроить ${label}`} onClick={() => setBuildVersion(version)}>
                    {label}
                  </button>
                ) : <span className="version-label">{label}</span>}
              </div>
            );
          })}
        </div>
      </main>
    </div>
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
