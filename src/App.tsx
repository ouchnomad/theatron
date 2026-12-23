import { Segment, SegmentedControl as CoreSegments } from "@alfalab/core-components-segmented-control";
import { Input } from "@alfalab/core-components-input";
import { Select } from "@alfalab/core-components-select";
import { Switch } from "@alfalab/core-components-switch";
import { Checkbox } from "@alfalab/core-components-checkbox";
import { Tag } from "@alfalab/core-components-tag";
import { NumericControl, px } from "./components/NumericControl";
import { InsetLegend, type InsetMetrics } from "./components/InsetLegend";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MobileFrame } from "./components/MobileFrame";
import { DEFAULT_SUBTITLE, type ReplaceFooterButtonLabelMode, type StickyFooterBackground, type StickyFooterPart } from "./components/StickyFooter";
import { DummyScreen } from "./screens/DummyScreen";
import { MobileScreen } from "./screens/MobileScreen";
import { SduiScreen } from "./screens/SduiScreen";
import { MobileTransition } from "./screens/MobileTransition";
import { Dashboard } from "./screens/Dashboard";
import { BankScreen, CarScreen, ConfirmationScreen, InternationalScreen, PolicyScreen } from "./screens/ExampleScreens";
import {
  DEFAULT_SHRINK_TUNE,
  type TabBarShrinkTune,
} from "./sandboxes/shrink/params";
import {
  DEFAULT_DOCK_TUNE,
  type TabBarDockTune,
} from "./sandboxes/dock/params";
import {
  DEFAULT_REPLACE_TUNE,
  REPLACE_BTN_H_COMPACT,
  type TabBarReplaceTune,
} from "./sandboxes/replace/params";
import {
  DEFAULT_ELLIPSIS_TUNE,
  ELLIPSIS_BTN_H_COMPACT,
  type TabBarEllipsisTune,
} from "./sandboxes/ellipsis/params";
import {
  DEFAULT_STAGED_TUNE,
  STAGED_BTN_H_COMPACT,
  type TabBarStagedTune,
} from "./sandboxes/staged/params";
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
const FOOTER_BUTTON_LABEL_MODES: readonly {
  id: ReplaceFooterButtonLabelMode;
  label: string;
}[] = [
  { id: "fade", label: "Фейд" },
  { id: "multiline", label: "2 строки" },
];

const DEFAULT_FOOTERS: Record<Technology, FooterSettings> = {
  host: { content: ["primary"], background: "solid", legacyBackground: "transparent" },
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
  buildVersion: "as-is",
  technology: "host",
  useBottomSafeArea: true,
  addSafeAreaInsets: true,
  tabbarVisible: true,
  tabbarGradient: true,
  tabbarShrinkOnScroll: false,
  tabbarTabCount: "4", tabbarTrailingButton: true,
  tabbarDockOnScroll: false, tabbarReplaceOnScroll: false,
  tabbarEllipsisOnScroll: false, tabbarStagedOnScroll: false,
  scrollCollapseDelayMs: 0,
  scrollExpandAtEnd: false,
  footerButtonLabelMode: "fade",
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
  const transition = screen.id === "transition";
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
  const [tabbarShrinkOnScroll, setTabbarShrinkOnScroll] = field("tabbarShrinkOnScroll");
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
  const [tabbarDockOnScroll, setTabbarDockOnScroll] = field("tabbarDockOnScroll");
  const [tabbarReplaceOnScroll, setTabbarReplaceOnScroll] = field("tabbarReplaceOnScroll");
  const [tabbarEllipsisOnScroll, setTabbarEllipsisOnScroll] = field("tabbarEllipsisOnScroll");
  const [tabbarStagedOnScroll, setTabbarStagedOnScroll] = field("tabbarStagedOnScroll");
  const [scrollCollapseDelayMs, setScrollCollapseDelayMs] = field("scrollCollapseDelayMs");
  const [scrollExpandAtEnd, setScrollExpandAtEnd] = field("scrollExpandAtEnd");
  const [footerButtonLabelMode, setFooterButtonLabelMode] = field("footerButtonLabelMode");
  const [chromePositions, setChromePositions] = field("chromePositions");
  const tabbarTabCountOptions = tabbarTrailingButton
    ? TABBAR_TAB_COUNTS
    : TABBAR_TAB_COUNTS.filter((option) => option.id !== "0");
  const [shrinkTune, setShrinkTune] = useState<TabBarShrinkTune>(DEFAULT_SHRINK_TUNE);
  const shrinkLiveProgressRef = useRef(0);
  const updateShrinkTune = (patch: Partial<TabBarShrinkTune>) => {
    setShrinkTune((current) => ({ ...current, ...patch }));
  };
  const rememberShrinkProgress = useCallback((progress: number) => {
    shrinkLiveProgressRef.current = progress;
  }, []);
  const [dockTune, setDockTune] = useState<TabBarDockTune>(DEFAULT_DOCK_TUNE);
  const dockLiveProgressRef = useRef(0);
  const updateDockTune = (patch: Partial<TabBarDockTune>) => {
    setDockTune((current) => ({ ...current, ...patch }));
  };
  const rememberDockProgress = useCallback((progress: number) => {
    dockLiveProgressRef.current = progress;
  }, []);
  const [replaceTune, setReplaceTune] = useState<TabBarReplaceTune>(DEFAULT_REPLACE_TUNE);
  const replaceLiveProgressRef = useRef(0);
  const updateReplaceTune = (patch: Partial<TabBarReplaceTune>) => {
    setReplaceTune((current) => ({ ...current, ...patch }));
  };
  const rememberReplaceProgress = useCallback((progress: number) => {
    replaceLiveProgressRef.current = progress;
  }, []);
  const [ellipsisTune, setEllipsisTune] = useState<TabBarEllipsisTune>(DEFAULT_ELLIPSIS_TUNE);
  const ellipsisLiveProgressRef = useRef(0);
  const updateEllipsisTune = (patch: Partial<TabBarEllipsisTune>) => {
    setEllipsisTune((current) => ({ ...current, ...patch }));
  };
  const rememberEllipsisProgress = useCallback((progress: number) => {
    ellipsisLiveProgressRef.current = progress;
  }, []);
  const [stagedTune, setStagedTune] = useState<TabBarStagedTune>(DEFAULT_STAGED_TUNE);
  const stagedLiveProgressRef = useRef(0);
  const updateStagedTune = (patch: Partial<TabBarStagedTune>) => {
    setStagedTune((current) => ({ ...current, ...patch }));
  };
  const rememberStagedProgress = useCallback((progress: number) => {
    stagedLiveProgressRef.current = progress;
  }, []);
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
  const tabbarShrinkActive = future && tabbarShrinkOnScroll;
  const tabbarDockActive = future && tabbarDockOnScroll;
  const tabbarReplaceActive = future && tabbarReplaceOnScroll;
  const tabbarEllipsisActive = future && tabbarEllipsisOnScroll;
  const tabbarStagedActive = future && tabbarStagedOnScroll;
  const scrollConceptActive =
    tabbarShrinkActive ||
    tabbarDockActive ||
    tabbarReplaceActive ||
    tabbarEllipsisActive ||
    tabbarStagedActive;

  useEffect(() => {
    if (future) return;
    setTabbarShrinkOnScroll(false);
    setTabbarDockOnScroll(false);
    setTabbarReplaceOnScroll(false);
    setTabbarEllipsisOnScroll(false);
    setTabbarStagedOnScroll(false);
  }, [future]);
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
        onClick={() => viewer.setOpen(true)}>Настройки · удерживайте два пальца или нажмите Esc</button>}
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
          <Select
            block
            size={40}
            aria-label="Экран"
            selected={screen.id}
            options={SCREENS.map(({ id, label }) => ({ key: id, content: label }))}
            onChange={({ selected }) => {
              const next = SCREENS.find((item) => item.id === selected?.key);
              if (next && next.id !== screen.id) {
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
          <ControlsSection key={page} id={page} title={`Шторка экран ${index + 1}`} defaultOpen={false}>
            {(["header", "body"] as const).map(part => {
              const darkHeader = theme === "dark" && part === "header";
              const headerKey = page === "first" ? "firstDarkHeader" : "darkHeader";
              const selectedHeader = page === "first" ? firstHeader : secondSheet.header;
              const label = part === "header" ? "Фон хедера" : "Фон контента";
              return (
                <div className="workspace__footer-options" key={part}>
                  <div className="workspace__footer-label">{label}</div>
                  <Select block size={40} aria-label={label} options={darkHeader ? DARK_HEADERS : SURFACES}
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
          </ControlsSection>
        )) : <>
        <ControlsSection id="sheet-title" title="Шторка" defaultOpen={false}>
          <SegmentedControl label="Положение шторки" name="sheet-position" options={SHEET_POSITIONS}
            value={sheetModes[buildVersion]}
            onChange={(mode) => setSheetModes((current) => ({ ...current, [buildVersion]: mode }))} />
          {screen.id !== "main" && (
            <div className="workspace__footer-options">
              <div className="workspace__footer-label">Контент хедера</div>
              <Select block size={40} aria-label="Контент хедера" options={HEADER_TYPES}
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
              <Select block size={40} aria-label={label} options={SURFACES} selected={value}
                onChange={({ selected }) => { if (selected) set(String(selected.key)); }} />
            </div>
          ))}
        </ControlsSection>

        <section className="workspace__controls" aria-labelledby="footer-title">
          <h2 className="workspace__controls-label" id="footer-title">Футер</h2>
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
                {(footerContent.includes("primary") || footerContent.includes("secondary")) && (
                  <div className="workspace__footer-options">
                    <SegmentedControl
                      label="Длинный текст в кнопках"
                      name="footer-button-label-mode"
                      options={FOOTER_BUTTON_LABEL_MODES}
                      value={footerButtonLabelMode}
                      onChange={setFooterButtonLabelMode}
                    />
                  </div>
                )}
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

        {future && (
          <section className="workspace__controls" aria-labelledby="scroll-params-title">
            <h2 className="workspace__controls-label" id="scroll-params-title">Параметры</h2>
            <div className="workspace__concept-fields">
              <RangeControl
                label="Задержка запуска"
                value={scrollCollapseDelayMs}
                min={0}
                max={1000}
                step={50}
                unit="мс"
                disabled={!scrollConceptActive}
                onChange={setScrollCollapseDelayMs}
              />
              <Toggle
                checked={scrollExpandAtEnd}
                disabled={!scrollConceptActive}
                onChange={setScrollExpandAtEnd}
                onLabel="Раскрытие в конце страницы"
                offLabel="Раскрытие в конце страницы выкл."
              />
            </div>
          </section>
        )}

        {future && (
          <section className="workspace__controls" aria-labelledby="animation-concepts-title">
            <h2 className="workspace__controls-label" id="animation-concepts-title">
              Концепты анимаций
            </h2>
            <AnimationConcept
              title="Вариант 1. Компактный таббар"
              enabled={tabbarShrinkOnScroll}
              onEnabledChange={(next) => {
                setTabbarShrinkOnScroll(next);
                if (next) {
                  setTabbarDockOnScroll(false);
                  setTabbarReplaceOnScroll(false);
                  setTabbarEllipsisOnScroll(false);
                  setTabbarStagedOnScroll(false);
                }
              }}
            >
              <RangeControl
                label="Длительность сжатия"
                value={shrinkTune.collapseMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarShrinkActive}
                onChange={(collapseMs) => updateShrinkTune({ collapseMs })}
              />
              <RangeControl
                label="Длительность раскрытия"
                value={shrinkTune.expandMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarShrinkActive}
                onChange={(expandMs) => updateShrinkTune({ expandMs })}
              />
              <RangeControl
                label="Компактный таб"
                value={shrinkTune.compactTab}
                min={28}
                max={54}
                unit="px"
                disabled={!tabbarShrinkActive}
                onChange={(compactTab) => updateShrinkTune({ compactTab })}
              />
              <RangeControl
                label="Ширина слота"
                value={shrinkTune.compactSlot}
                min={36}
                max={64}
                unit="px"
                disabled={!tabbarShrinkActive}
                onChange={(compactSlot) => updateShrinkTune({ compactSlot })}
              />
              <RangeControl
                label="Компактный FAB"
                value={shrinkTune.compactFab}
                min={28}
                max={62}
                unit="px"
                disabled={!tabbarShrinkActive}
                onChange={(compactFab) => updateShrinkTune({ compactFab })}
              />
              <Toggle
                checked={shrinkTune.progressLocked}
                disabled={!tabbarShrinkActive}
                onChange={(progressLocked) => updateShrinkTune({
                  progressLocked,
                  progress: progressLocked
                    ? shrinkLiveProgressRef.current
                    : shrinkTune.progress,
                })}
                onLabel="Кадр зафиксирован"
                offLabel="Зафиксировать кадр"
              />
              {shrinkTune.progressLocked && (
                <RangeControl
                  label="Прогресс"
                  value={Math.round(shrinkTune.progress * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={!tabbarShrinkActive}
                  onChange={(progress) => updateShrinkTune({ progress: progress / 100 })}
                />
              )}
              <button
                type="button"
                className="workspace__concept-reset"
                disabled={!tabbarShrinkActive}
                onClick={() => setShrinkTune(DEFAULT_SHRINK_TUNE)}
              >
                Сбросить анимацию
              </button>
            </AnimationConcept>
            <AnimationConcept
              title="Вариант 2. iOS стиль"
              enabled={tabbarDockOnScroll}
              onEnabledChange={(next) => {
                setTabbarDockOnScroll(next);
                if (next) {
                  setTabbarShrinkOnScroll(false);
                  setTabbarReplaceOnScroll(false);
                  setTabbarEllipsisOnScroll(false);
                  setTabbarStagedOnScroll(false);
                }
              }}
            >
              <RangeControl
                label="Длительность сжатия"
                value={dockTune.collapseMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarDockActive}
                onChange={(collapseMs) => updateDockTune({ collapseMs })}
              />
              <RangeControl
                label="Длительность раскрытия"
                value={dockTune.expandMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarDockActive}
                onChange={(expandMs) => updateDockTune({ expandMs })}
              />
              <RangeControl
                label="Компактный таб"
                value={dockTune.compactTab}
                min={36}
                max={62}
                unit="px"
                disabled={!tabbarDockActive}
                onChange={(compactTab) => updateDockTune({ compactTab })}
              />
              <RangeControl
                label="Зазор в доке"
                value={dockTune.gap}
                min={0}
                max={20}
                unit="px"
                disabled={!tabbarDockActive}
                onChange={(gap) => updateDockTune({ gap })}
              />
              <RangeControl
                label="Высота кнопок"
                value={dockTune.buttonCompactHeight}
                min={36}
                max={62}
                unit="px"
                disabled={!tabbarDockActive}
                onChange={(buttonCompactHeight) => updateDockTune({ buttonCompactHeight })}
              />
              <Toggle
                checked={dockTune.progressLocked}
                disabled={!tabbarDockActive}
                onChange={(progressLocked) => updateDockTune({
                  progressLocked,
                  progress: progressLocked
                    ? dockLiveProgressRef.current
                    : dockTune.progress,
                })}
                onLabel="Кадр зафиксирован"
                offLabel="Зафиксировать кадр"
              />
              {dockTune.progressLocked && (
                <RangeControl
                  label="Прогресс"
                  value={Math.round(dockTune.progress * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={!tabbarDockActive}
                  onChange={(progress) => updateDockTune({ progress: progress / 100 })}
                />
              )}
              <button
                type="button"
                className="workspace__concept-reset"
                disabled={!tabbarDockActive}
                onClick={() => setDockTune(DEFAULT_DOCK_TUNE)}
              >
                Сбросить анимацию
              </button>
            </AnimationConcept>
            <AnimationConcept
              title="Вариант 3. Скрытие таббара"
              enabled={tabbarReplaceOnScroll}
              onEnabledChange={(next) => {
                setTabbarReplaceOnScroll(next);
                if (next) {
                  setTabbarShrinkOnScroll(false);
                  setTabbarDockOnScroll(false);
                  setTabbarEllipsisOnScroll(false);
                  setTabbarStagedOnScroll(false);
                }
              }}
            >
              <RangeControl
                label="Длительность сжатия"
                value={replaceTune.collapseMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarReplaceActive}
                onChange={(collapseMs) => updateReplaceTune({ collapseMs })}
              />
              <RangeControl
                label="Длительность раскрытия"
                value={replaceTune.expandMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarReplaceActive}
                onChange={(expandMs) => updateReplaceTune({ expandMs })}
              />
              <RangeControl
                label="Сжатие таббара"
                value={replaceTune.tabbarScale}
                min={0}
                max={80}
                unit="%"
                disabled={!tabbarReplaceActive}
                onChange={(tabbarScale) => updateReplaceTune({ tabbarScale })}
              />
              <RangeControl
                label="Запас уезда таббара"
                value={replaceTune.hideExtra}
                min={0}
                max={80}
                unit="px"
                disabled={!tabbarReplaceActive}
                onChange={(hideExtra) => updateReplaceTune({ hideExtra })}
              />
              <RangeControl
                label="Высота кнопок"
                value={replaceTune.buttonCompactHeight}
                min={36}
                max={REPLACE_BTN_H_COMPACT + 8}
                unit="px"
                disabled={!tabbarReplaceActive}
                onChange={(buttonCompactHeight) => updateReplaceTune({ buttonCompactHeight })}
              />
              <Toggle
                checked={replaceTune.progressLocked}
                disabled={!tabbarReplaceActive}
                onChange={(progressLocked) => updateReplaceTune({
                  progressLocked,
                  progress: progressLocked
                    ? replaceLiveProgressRef.current
                    : replaceTune.progress,
                })}
                onLabel="Кадр зафиксирован"
                offLabel="Зафиксировать кадр"
              />
              {replaceTune.progressLocked && (
                <RangeControl
                  label="Прогресс"
                  value={Math.round(replaceTune.progress * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={!tabbarReplaceActive}
                  onChange={(progress) => updateReplaceTune({ progress: progress / 100 })}
                />
              )}
              <button
                type="button"
                className="workspace__concept-reset"
                disabled={!tabbarReplaceActive}
                onClick={() => setReplaceTune(DEFAULT_REPLACE_TUNE)}
              >
                Сбросить анимацию
              </button>
            </AnimationConcept>
            <AnimationConcept
              title="Вариант 4. Многоточие+"
              enabled={tabbarEllipsisOnScroll}
              onEnabledChange={(next) => {
                setTabbarEllipsisOnScroll(next);
                if (next) {
                  setTabbarShrinkOnScroll(false);
                  setTabbarDockOnScroll(false);
                  setTabbarReplaceOnScroll(false);
                  setTabbarStagedOnScroll(false);
                }
              }}
            >
              <RangeControl
                label="Длительность сжатия"
                value={ellipsisTune.collapseMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarEllipsisActive}
                onChange={(collapseMs) => updateEllipsisTune({ collapseMs })}
              />
              <RangeControl
                label="Длительность раскрытия"
                value={ellipsisTune.expandMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarEllipsisActive}
                onChange={(expandMs) => updateEllipsisTune({ expandMs })}
              />
              <RangeControl
                label="Компактный таб"
                value={ellipsisTune.compactTab}
                min={36}
                max={62}
                unit="px"
                disabled={!tabbarEllipsisActive}
                onChange={(compactTab) => updateEllipsisTune({ compactTab })}
              />
              <RangeControl
                label="Зазор в доке"
                value={ellipsisTune.gap}
                min={0}
                max={20}
                unit="px"
                disabled={!tabbarEllipsisActive}
                onChange={(gap) => updateEllipsisTune({ gap })}
              />
              <RangeControl
                label="Запас уезда островка"
                value={ellipsisTune.exitExtra}
                min={24}
                max={160}
                unit="px"
                disabled={!tabbarEllipsisActive}
                onChange={(exitExtra) => updateEllipsisTune({ exitExtra })}
              />
              <RangeControl
                label="Высота кнопок"
                value={ellipsisTune.buttonCompactHeight}
                min={36}
                max={ELLIPSIS_BTN_H_COMPACT + 8}
                unit="px"
                disabled={!tabbarEllipsisActive}
                onChange={(buttonCompactHeight) => updateEllipsisTune({ buttonCompactHeight })}
              />
              <RangeControl
                label="Размер шеврона"
                value={ellipsisTune.moreSize}
                min={40}
                max={64}
                unit="px"
                disabled={!tabbarEllipsisActive}
                onChange={(moreSize) => updateEllipsisTune({ moreSize })}
              />
              <Toggle
                checked={ellipsisTune.progressLocked}
                disabled={!tabbarEllipsisActive}
                onChange={(progressLocked) => updateEllipsisTune({
                  progressLocked,
                  progress: progressLocked
                    ? ellipsisLiveProgressRef.current
                    : ellipsisTune.progress,
                })}
                onLabel="Кадр зафиксирован"
                offLabel="Зафиксировать кадр"
              />
              {ellipsisTune.progressLocked && (
                <RangeControl
                  label="Прогресс"
                  value={Math.round(ellipsisTune.progress * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={!tabbarEllipsisActive}
                  onChange={(progress) => updateEllipsisTune({ progress: progress / 100 })}
                />
              )}
              <button
                type="button"
                className="workspace__concept-reset"
                disabled={!tabbarEllipsisActive}
                onClick={() => setEllipsisTune(DEFAULT_ELLIPSIS_TUNE)}
              >
                Сбросить анимацию
              </button>
            </AnimationConcept>
            <AnimationConcept
              title="Вариант 5. Поэтапный"
              enabled={tabbarStagedOnScroll}
              onEnabledChange={(next) => {
                setTabbarStagedOnScroll(next);
                if (next) {
                  setTabbarShrinkOnScroll(false);
                  setTabbarDockOnScroll(false);
                  setTabbarReplaceOnScroll(false);
                  setTabbarEllipsisOnScroll(false);
                }
              }}
            >
              <RangeControl
                label="Длительность сжатия"
                value={stagedTune.collapseMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarStagedActive}
                onChange={(collapseMs) => updateStagedTune({ collapseMs })}
              />
              <RangeControl
                label="Длительность раскрытия"
                value={stagedTune.expandMs}
                min={200}
                max={1600}
                step={20}
                unit="мс"
                disabled={!tabbarStagedActive}
                onChange={(expandMs) => updateStagedTune({ expandMs })}
              />
              <RangeControl
                label="Компактный таб"
                value={stagedTune.compactTab}
                min={36}
                max={62}
                unit="px"
                disabled={!tabbarStagedActive}
                onChange={(compactTab) => updateStagedTune({ compactTab })}
              />
              <RangeControl
                label="Зазор в доке"
                value={stagedTune.gap}
                min={0}
                max={20}
                unit="px"
                disabled={!tabbarStagedActive}
                onChange={(gap) => updateStagedTune({ gap })}
              />
              <RangeControl
                label="Запас уезда кусков"
                value={stagedTune.exitExtra}
                min={24}
                max={160}
                unit="px"
                disabled={!tabbarStagedActive}
                onChange={(exitExtra) => updateStagedTune({ exitExtra })}
              />
              <RangeControl
                label="Высота кнопок"
                value={stagedTune.buttonCompactHeight}
                min={36}
                max={STAGED_BTN_H_COMPACT + 8}
                unit="px"
                disabled={!tabbarStagedActive}
                onChange={(buttonCompactHeight) => updateStagedTune({ buttonCompactHeight })}
              />
              <Toggle
                checked={stagedTune.progressLocked}
                disabled={!tabbarStagedActive}
                onChange={(progressLocked) => updateStagedTune({
                  progressLocked,
                  progress: progressLocked
                    ? stagedLiveProgressRef.current
                    : stagedTune.progress,
                })}
                onLabel="Кадр зафиксирован"
                offLabel="Зафиксировать кадр"
              />
              {stagedTune.progressLocked && (
                <RangeControl
                  label="Прогресс"
                  value={Math.round(stagedTune.progress * 100)}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={!tabbarStagedActive}
                  onChange={(progress) => updateStagedTune({ progress: progress / 100 })}
                />
              )}
              <button
                type="button"
                className="workspace__concept-reset"
                disabled={!tabbarStagedActive}
                onClick={() => setStagedTune(DEFAULT_STAGED_TUNE)}
              >
                Сбросить анимацию
              </button>
            </AnimationConcept>
          </section>
        )}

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
            const replaceActive = !transition && isFuture && tabbarReplaceOnScroll;
            const ellipsisActive = !transition && isFuture && tabbarEllipsisOnScroll;
            const stagedActive = !transition && isFuture && tabbarStagedOnScroll;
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
                      headerColor={transition ? firstHeader : headerColor}
                      bodyColor={transition ? transitionColors.first.body : bodyColor ?? (screen.id === "main" ? "surface" : "base")}
                      onMetrics={active ? setMetrics : undefined}
                      contractOverride={contractInput === undefined ? undefined : px(contractInput, MAX_FOOTER_GAP)}
                      screenLabel={screen.label}
                      startAtEnd={screen.id === "dummy"}
                      scenario={active ? scenario : { ...scenario, version }}
                      tabbarVisible={!transition && tabbarVisible}
                      tabbarGradient={tabbarGradient}
                      tabbarShrinkOnScroll={!transition && isFuture && tabbarShrinkOnScroll}
                      tabbarDockOnScroll={!transition && isFuture && tabbarDockOnScroll}
                      tabbarReplaceOnScroll={replaceActive}
                      tabbarEllipsisOnScroll={ellipsisActive}
                      tabbarStagedOnScroll={stagedActive}
                      scrollCollapseDelayMs={isFuture ? scrollCollapseDelayMs : 0}
                      scrollExpandAtEnd={isFuture && scrollExpandAtEnd}
                      shrinkTune={shrinkTune}
                      dockTune={dockTune}
                      replaceTune={replaceTune}
                      ellipsisTune={ellipsisTune}
                      stagedTune={stagedTune}
                      onShrinkProgress={active ? rememberShrinkProgress : undefined}
                      onDockProgress={active ? rememberDockProgress : undefined}
                      onReplaceProgress={active ? rememberReplaceProgress : undefined}
                      onEllipsisProgress={active ? rememberEllipsisProgress : undefined}
                      onStagedProgress={active ? rememberStagedProgress : undefined}
                      tabbarTabCount={Number(tabbarTabCount)}
                      tabbarTrailingButton={tabbarTrailingButton}
                      footer={!transition && footerVisible && footerContent.length > 0
                        ? {
                            content: footerContent, primaryLabel, secondaryLabel, subtitleText,
                            background,
                            version,
                            topGap: isFuture ? FOOTER_TOP_GAP : footerTop,
                            bottomPadding: isFuture ? 0 : footerBottom,
                            replaceLabelMode: footerButtonLabelMode,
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
                      {transition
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

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  disabled = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className="workspace__range-control">
      <span>{label}</span>
      <span className="workspace__range-control-value">
        {value} {unit}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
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

function ControlsChevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ControlsSection({
  id,
  title,
  children,
  defaultOpen = true,
}: {
  id: string;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className="workspace__controls"
      aria-labelledby={id}
      data-open={open ? "" : undefined}
    >
      <div className="workspace__controls-head">
        <h2 className="workspace__controls-label" id={id}>{title}</h2>
        <button
          type="button"
          className="workspace__concept-chevron"
          aria-expanded={open}
          aria-label={open ? "Скрыть настройки" : "Показать настройки"}
          onClick={() => setOpen((current) => !current)}
        >
          <ControlsChevron />
        </button>
      </div>
      {open ? children : null}
    </section>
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
    <Switch size={20} checked={checked} disabled={disabled}
      label={checked ? onLabel : offLabel} onChange={(event) => onChange(event.target.checked)} />
  );
}

function AnimationConcept({
  title,
  enabled,
  onEnabledChange,
  children,
}: {
  title: string;
  enabled: boolean;
  onEnabledChange: (next: boolean) => void;
  children?: ReactNode;
}) {
  const hasSettings = children != null;
  const [open, setOpen] = useState(enabled);

  useEffect(() => {
    if (enabled) setOpen(true);
  }, [enabled]);

  return (
    <div className="workspace__concept" data-open={hasSettings && open ? "" : undefined}>
      <div className="workspace__concept-head">
        <p className="workspace__concept-title">{title}</p>
        {hasSettings && (
          <button
            type="button"
            className="workspace__concept-chevron"
            aria-expanded={open}
            aria-label={open ? "Скрыть настройки" : "Показать настройки"}
            onClick={() => setOpen((current) => !current)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"
                fill="currentColor"
              />
            </svg>
          </button>
        )}
      </div>
      <Toggle
        checked={enabled}
        onChange={onEnabledChange}
        onLabel="Включён"
        offLabel="Выключен"
      />
      {hasSettings && open && (
        <div className="workspace__concept-fields">{children}</div>
      )}
    </div>
  );
}
