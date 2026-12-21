import { NumericControl } from "./NumericControl";
import type { getContentLayout, getPlatformGeometry, PreviewScenario } from "../screens/insetLayout";

export type InsetMetrics = {
  layout: ReturnType<typeof getContentLayout>;
  geometry: ReturnType<typeof getPlatformGeometry>;
  homeHeight: number;
  browserHeight: number;
  topHeight: number;
  tabbarHeight: number;
  footerHeight: number;
};

type Field = { value: string; max: number; onChange: (value: string) => void };

type Props = {
  browser: "safari" | "chrome";
  fields: Record<string, Field | undefined>;
  footerFields: (Field & { label: string })[];
  metrics?: InsetMetrics;
  scenario: PreviewScenario;
  contentGap: number;
  pinned: string[];
  onHover: (id: string | null) => void;
  onToggle: (id: string) => void;
};

export function InsetLegend({ browser, metrics, scenario, contentGap, fields, footerFields, pinned, onHover, onToggle }: Props) {
  if (!metrics) return null;
  const { layout, geometry, homeHeight, browserHeight, topHeight, tabbarHeight, footerHeight } = metrics;
  const { technology, mode, version, system } = scenario;
  const rows: { style: string; title: string; value: number; note: string }[] = [];
  function add(style: string, title: string, value: number, note: string) {
    if (value > 0 || fields[style]) rows.push({ style, title, value: Math.round(value), note });
  }

  add("content", "Внизу контента", contentGap, layout.contentReserve
    ? `В паддинге последнего элемента нужно ${layout.contentReserve} px под ${footerHeight ? "футер и зазор снизу" : "таббар и зазор"}.`
    : "Собственный отступ последнего элемента.");
  if (footerHeight) {
    add("footer", "Зона футера", footerHeight + layout.footerOuterGap,
      "Высота футера с внутренними и внешними отступами.");
  }

  const height = layout.insetHighlightHeight;
  if (layout.insetKind === "contract") {
    add("contract", "Компенсация контракта", height,
      `Ручной отступ от низа контейнера. Таббар занимает ${Math.round(tabbarHeight)} px.`);
  } else if (layout.containerInset) {
    add(layout.insetKind, technology === "multistep" ? "Отступ многошага" : "Отступ SDUI", height,
      "Контейнер берёт высоту таббара с нижним зазором из переменной хоста.");
  } else if (mode === "native") {
    add("safe", "Safe Area", system === "ios" ? height : 0, tabbarHeight ? "Зона Home и таббар над ней." : "Совпадает с зоной Home.");
  } else if (layout.insetKind === "host") {
    add("host", "Отступ хоста", height,
      `Таббар с зазором (${Math.round(tabbarHeight)} px) + 12 px. ${technology === "host" ? "Добавляется в конце списка." : "Уменьшает высоту контейнера."}`);
  }
  if (mode !== "native" && technology === "multistep" && version === "as-is" && tabbarHeight) {
    add("fixed", "Отступ многошага", height, "Фиксированное значение при видимом таббаре.");
  }
  if (mode === "native" && system === "android" && !scenario.useBottomSafeArea && tabbarHeight) {
    add("clip", "Граница прокрутки", layout.scrollClip, "От низа экрана до верха таббара.");
  }
  add("auto", "Автоматический inset", layout.autoInsetBoundary - geometry.sheetBottom,
    mode === "native" ? "Список и футер учитывают Safe Area." : "SDUI применяет inset таббара от хоста.");
  const browserName = browser === "safari" ? "Safari" : "Chrome";
  add("address", "Адресная строка", topHeight, `Панель ${browserName} над страницей.`);
  add("browser", topHeight ? "Навигация" : "Панель браузера", browserHeight, `Панель ${browserName} над зоной Home.`);
  add("home", "Зона Home", homeHeight, system === "ios" ? "Системная зона iOS." : "Высота задана в HomeIndicator.");

  return (
    <ul className="inset-legend">
      {rows.map(({ style, title, value, note }) => (
        <li key={style}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") onHover(style);
            }}
            onPointerLeave={() => onHover(null)}
            onPointerCancel={() => onHover(null)}
          >
          <button type="button" aria-pressed={pinned.includes(style)} onClick={() => onToggle(style)}
          >
            <i className={`inset-key inset-key--${style}`} aria-hidden="true" />
            <span>{title}</span>
            {!fields[style] && <strong>{value} px</strong>}
            <small>{note}</small>
          </button>
          {fields[style] && (
            <div className="inset-legend__value">
              <NumericControl label={title} {...fields[style]} />
            </div>
          )}
          {style === "footer" && footerFields.map((field) => (
            <NumericControl key={field.label} {...field} />
          ))}
        </li>
      ))}
    </ul>
  );
}
