import { assetUrl } from "../lib/assets";
import { NavigationQrScanLine24Icon } from "@alfalab/icons-glyph-26/NavigationQrScanLine24Icon";
import { NavigationPaymentLine24Icon } from "@alfalab/icons-glyph-26/NavigationPaymentLine24Icon";
import { BankCardLine24Icon } from "@alfalab/icons-glyph-26/BankCardLine24Icon";
import { ClockLine24Icon } from "@alfalab/icons-glyph-26/ClockLine24Icon";
import { DiamondsLine24Icon } from "@alfalab/icons-glyph-26/DiamondsLine24Icon";
import { ShieldLine24Icon } from "@alfalab/icons-glyph-26/ShieldLine24Icon";
import { art } from "./ExampleScreens";

const services = [
  ["Инвестиции", "К доходу", "#b2f293"], ["Заправки", "Кэшбэк на топливо", "#eacaff"],
  ["Мобайл", "Кэшбэк 3000 ₽", "#ffe9ba"], ["Тревел", "Кэшбэк до 10%", "#c3e6ff"],
  ["Страхование", "ОСАГО с кэшбэком", "#ffd3c8"], ["Бизнес", "Всё для роста", "#c5e8e2"],
];
const groups: [string, string[][]][] = [
  ["События", [["Подключите Госуслуги к банку", "", "DigitalProfile_square"], ["Инвестиции стали ближе", "", "new_investments_square"], ["Если забыли кодовое слово", "", "CodeWord_square"]]],
  ["Ваши привилегии", [["6 привилегий", "Пользуйтесь уже сейчас", "base_stack_480x468_30-07-2026"], ["+9 привилегий", "Прокачайте с Альфа-Смарт", "smart_m_promotion_logo_480x468_05-02-2026"]]],
  ["Лучший кэшбэк от партнёров", [["Альфа-Афиша", "до 55%"], ["Альфа-Маркет", "до 50%"], ["Л’ОКСИТАН", "10%"]]],
  ["Новый продукт", [["Карты, счета и сервисы", "На лучших условиях", "ONPMain_bg_6"], ["Накопить", "Стабильный доход", "Main_save_7"], ["Взять деньги", "На любые цели", "Main_credit_7"]]],
  ["Курсы валют и металлов", [["Доллар США", "82,00 / 76,00"], ["Евро", "97,66 / 89,87"], ["Китайский юань", "11,38 / 11,25"]]],
  ["На карте", [["Банкоматы", "Кэшбэк"], ["Офисы", "Запланировать визит в банк"]]],
  ["Кредиты", [["Получите деньги", "На выгодных условиях"], ["Под залог недвижимости", "До 30 млн ₽"]]],
  ["Альфа-Выгодно", [["Забирайте весь кэшбэк", "А ещё скидки и промокоды", "sduiCollection_Boomerang_Card_dynamicMain"], ["+1 категория кэшбэка", "С Альфа-Смарт", "alfa-smart-3-version-AO-mobile"], ["Предложения партнёров", "", "main_am"]]],
  ["Деньги за рекомендации", [["Пригласите и заработайте", "Платим за каждого друга", "main_new2603"], ["300 ₽ за карту", "Советуй друзьям", "Kubik_Main_aprel"]]],
  ["Альфа-Тревел", [["Авиабилеты по лучшим ценам", "Дубай, Стамбул, Мале и другие", "widgetBG"], ["Отели", "Кэшбэк 10% и оплата позже", "hotel"], ["Мои заказы", "История и управление", "chemodan_without_bg"]]],
  ["Игры", [["Золотое чутьё", "Делим 1 кг золота", "ZL_kubik_na_gl_blue"], ["Альфа-Мания", "Государственная лотерея", "kubik_change"], ["100 секунд", "Заберите до 5000 ₽", "100sec2"], ["Наобум", "Умножаем кэшбэк в 20 раз", "Tochka-vhoda-kubik-igranew"], ["Interchess", "Шахматная платформа"]]],
  ["Инвестиции", [["Заработайте больше", "Инвестиции от 100 ₽", "invest-earn-more-mobile"], ["Открыть брокерский счёт", "", "invest-open-ba-mobile"], ["Цифровые активы", "Инвестиции будущего", "invest-dfa-mobile"], ["Альфа-инвестиции", "Торгуйте в браузере", "invest-alfa-investments-mobile"], ["Акции на выбор", "от 250 ₽", "invest-stocks-mobile"], ["Будьте в курсе событий", "Новости и аналитика", "invest-be-in-mobile"]]],
];

export function Dashboard({ onMobile }: { onMobile?: () => void } = {}) {
  return (
    <div className="example dashboard" data-name="📱 SuperApp">
      <div data-name="Sheet">
        <div data-name="Body">
          <header data-name="🔩 Navbar"><b>Деньги ›</b><span>🎁  За друга</span></header>
          <div className="example-content" data-name="Content">
            <div className="balance">Счёт погашения кредита<strong>0,00 ₽</strong><i>●  ●  ●  ●</i></div>
            <div className="shortcuts">
              <span><NavigationQrScanLine24Icon /></span><span><img className="sbp-logo" alt="СБП" src={assetUrl("a1a11f88cf9c72c3.svg")} /></span><span>⇄</span>
              <span><ShieldLine24Icon /></span><span>Себе</span>
            </div>
            <div className="quick-links">
              <span><BankCardLine24Icon />Деньги</span><span><NavigationPaymentLine24Icon />Платежи</span>
              <span><ClockLine24Icon />История</span><span><DiamondsLine24Icon />Открыть</span>
            </div>
            <div className="services">
              {services.map(([name, tag, color]) => (
                <div key={name} style={{ backgroundColor: color }}>
                  {name}{name === "Мобайл" && onMobile && (
                    <button className="open-mobile" type="button" aria-label="Мобайл" onClick={onMobile} />
                  )}<span>{tag}</span>
                </div>
              ))}
              <strong>Все сервисы</strong>
            </div>
            {groups.map(([heading, items]) => (
              <section key={heading}>
                <h2>{heading}</h2>
                <div className="dashboard-cards">
                  {items.map(([name, detail, image]) => (
                    <article key={name}>
                      {image && <img alt="" src={art(image)} loading="lazy" />}
                      <b>{name}</b><small>{detail}</small>
                    </article>
                  ))}
                </div>
              </section>
            ))}
            <strong>Настроить главный экран</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
