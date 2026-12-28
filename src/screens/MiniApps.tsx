import { useLayoutEffect, useRef } from "react";
import { CrossLine24Icon } from "@alfalab/icons-glyph-26/CrossLine24Icon";
import { NavigationQrScanLine24Icon } from "@alfalab/icons-glyph-26/NavigationQrScanLine24Icon";
import { EyeOffLine24Icon } from "@alfalab/icons-glyph-26/EyeOffLine24Icon";
import { WorldLine24Icon } from "@alfalab/icons-glyph-26/WorldLine24Icon";
import { DocumentLine24Icon } from "@alfalab/icons-glyph-26/DocumentLine24Icon";
import { MagnifierLine24Icon } from "@alfalab/icons-glyph-26/MagnifierLine24Icon";
import { MobilePhoneLine24Icon } from "@alfalab/icons-glyph-26/MobilePhoneLine24Icon";
import { GamepadLine24Icon } from "@alfalab/icons-glyph-26/GamepadLine24Icon";
import { HouseLine24Icon } from "@alfalab/icons-glyph-26/HouseLine24Icon";
import { Money, Sbp, Transfer } from "./DashboardActions";
import "./MiniApps.css";

const accounts = [
  ["Карты", "Текущий зарплатный счёт", "288 222,45 ₽", "Активировать карту *6413"],
  ["Накопления", "Альфа-Счёт", "0,00 ₽", "Доступна приветственная надбавка", "13,5 %"],
  ["", "Альфа-Вклад Максимальный", "100 896,58 ₽", "Срок до 8 марта 2027 г.", "13,32 %"],
  ["Счета", "Текущий счёт USD", "120,86 $"],
  ["", "Текущий счёт", "0,00 ₽"],
  ["", "Счёт погашения кредита", "0,00 ₽"],
  ["Кредиты", "Кредит наличными", "1 599 693,17 ₽", "18 января спишем платёж 48 800,00 ₽"],
  ["Ипотека", "Ипотечный кредит", "3 552 482,59 ₽", "Платёж 20 января 35 665,77 ₽"],
  ["Страхование", "Ипотека", "Здоровье, имущество", "Действует до 06.02.2027"],
  ["Другие", "Карта Сбербанк", "•• 0006"],
];

function Accounts() {
  return <>
    <div className="accounts-total">
      Ваш баланс <EyeOffLine24Icon />
      <b>399 017,94 ₽</b>
      <span>👛　Открыть новый продукт</span>
    </div>
    <div className="accounts-offers">
      <article>Приумножить<h3>Накопления</h3><div>Счета, вклады<br />и инвестиции</div></article>
      <article>Взять<h3>Кредит</h3><div>На выгодных<br />условиях</div></article>
    </div>
    {accounts.map(([heading, name, sum, note, rate]) => <section key={name}>
      {heading && <h2>{heading}</h2>}
      <article>{rate && <em>{rate}</em>}{heading === "Карты" && <em className="salary-card">6413</em>}
        {name}<h3>{sum}</h3>{note && <div>{note}</div>}
      </article>
    </section>)}
  </>;
}

const transfers = [
  ["Между счетами", Transfer], ["По номеру телефона", Sbp], ["За рубеж", WorldLine24Icon],
  ["По номеру карты", Money], ["По реквизитам", DocumentLine24Icon], ["Обмен валют", Transfer],
] as const;
const services = ["Мобильная связь", "Интернет, телефония, ТВ", "Игры и сервисы", "Коммунальные услуги",
  "Транспорт", "Госуслуги", "Школы, вузы, детские сады", "Финансы и страхование",
  "Благотворительность", "Покупки и досуг", "Запрос денег"];
function Payments() {
  return <>
    <div className="payments-favorites">
      {["Мои платежи", "Счета ЖКУ", "Штрафы"].map((item, i) =>
        <div key={item}><span>{[<Money />, <HouseLine24Icon />, <DocumentLine24Icon />][i]}</span>
          {item}{i > 0 && <small>{i === 1 ? "Дом" : "Авто"}</small>}</div>)}
    </div>
    <h2>Переводы</h2>
    <div className="payments-transfers">{transfers.map(([label, Icon]) =>
      <div key={label}><span><Icon /></span>{label}</div>)}</div>
    <h2>Платежи</h2>
    <div className="payments-note">😍　Все платежи без комиссии</div>
    <div className="payments-search"><MagnifierLine24Icon />Найти поставщика</div>
    <div className="payments-list">{services.map((name, i) => {
      const Icon = [MobilePhoneLine24Icon, WorldLine24Icon, GamepadLine24Icon, HouseLine24Icon][i] ?? DocumentLine24Icon;
      return <div key={name}><Icon />{name}</div>;
    })}</div>
    <h2>Условия</h2><p>Тарифы　 Лимиты</p>
    <h2>Шаблоны и автоплатежи</h2><p>Мой телефон　 Создать шаблон</p>
  </>;
}

export function MiniApps({ payments = false }: { payments?: boolean; headerKind?: string }) {
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { body.current?.scrollTo(0, 0); }, [payments]);
  return <div className="example mini-apps" data-name="📱 SuperApp">
    <div data-name="Sheet">
      <header className="mini-header" data-name="Navbar">
        <div className="mini-header__handle" />
        <h2>{payments ? "Платежи" : "Деньги"}</h2>
        <span className="mini-header__action">{payments ? <NavigationQrScanLine24Icon /> : "•••"}</span>
        <span className="mini-header__action"><CrossLine24Icon /></span>
      </header>
      <div data-name="Body" ref={body}>
        <div key={String(payments)} className="example-content" data-name="Content">
          {payments ? <Payments /> : <Accounts />}
        </div>
      </div>
    </div>
  </div>;
}
