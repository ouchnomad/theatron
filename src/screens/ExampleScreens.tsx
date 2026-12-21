import { assetUrl } from "../lib/assets";
import type { ReactNode } from "react";
import { BellLine24Icon } from "@alfalab/icons-glyph-26/BellLine24Icon";
import { ParkingSignLine24Icon } from "@alfalab/icons-glyph-26/ParkingSignLine24Icon";
import { GasStationLine24Icon } from "@alfalab/icons-glyph-26/GasStationLine24Icon";
import { ChevronDownLine24Icon } from "@alfalab/icons-glyph-26/ChevronDownLine24Icon";
import { ChevronUpLine24Icon } from "@alfalab/icons-glyph-26/ChevronUpLine24Icon";
import { ShieldLine24Icon } from "@alfalab/icons-glyph-26/ShieldLine24Icon";
import { InformationCircle24Icon } from "@alfalab/icons-glyph-26/InformationCircle24Icon";
import { MiniAppHeader, type HeaderKind } from "../components/MiniAppHeader";
import "./Examples.css";

type Props = { headerKind: HeaderKind };
export const art = (name: string) => import.meta.env.BASE_URL + "examples/" + name + ".png";

function Example({ headerKind, title, children, bank = false }: Props & {
  title: string; children: ReactNode; bank?: boolean;
}) {
  return (
    <div className="example" data-name="📱 SuperApp">
      <div data-name="Sheet">
        <MiniAppHeader kind={headerKind} title={title} bank={bank} />
        <div data-name="Body">
          <div className="example-content" data-name="Content">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function CarScreen(props: Props) {
  return (
    <Example {...props} title="Ваш авто">
      <img className="car-picture" src={art("v3_ios_onbord")} alt="" />
      <h2 data-sheet-title>Авто – всё для водителей в одном месте</h2>
      <div className="car-row"><BellLine24Icon />Сообщим о штрафах и задолженностях, чтобы ничего не пропустили</div>
      <div className="car-row"><ParkingSignLine24Icon />Сделаем оплату парковок, штрафов и платных дорог быстрой и без комиссий</div>
      <div className="car-row"><GasStationLine24Icon />Подберем заправки, товары и услуги для авто с кэшбэком</div>
    </Example>
  );
}

const countries = ["🇹🇯 Таджикистан", "🇺🇿 Узбекистан", "🇰🇬 Кыргызстан", "🇰🇿 Казахстан",
  "🇦🇲 Армения", "🇧🇾 Беларусь", "🇦🇿 Азербайджан", "🇨🇳 Китай", "🇬🇪 Грузия", "🇹🇷 Турция", "🌐 Все страны"];

export function InternationalScreen(props: Props) {
  return (
    <Example {...props} title="Переводы">
      <section className="countries">
        <h3 data-sheet-title>Куда перевести</h3>
        <ul>{countries.map(country => {
          const index = country.indexOf(" ");
          return <li key={country}><span>{country.slice(0, index)}</span>{country.slice(index)}</li>;
        })}</ul>
      </section>
    </Example>
  );
}

function Account({ label = "Номер счёта" }: { label?: string }) {
  return <>
    <small>{label}</small>
    <div className="example-account">
      <span>₽</span>
      <div><small>Текущий зарплатный счёт ··0000</small><b>125 000,00 ₽</b></div>
      <ChevronDownLine24Icon />
    </div>
  </>;
}

export function BankScreen(props: Props) {
  return (
    <Example {...props} title="Перевод по реквизитам" bank>
      <div className="bank-tip">
        <p><span><img className="sbp-logo" alt="СБП" src={assetUrl("a1a11f88cf9c72c3.svg")} /></span>Если знаете УИН — переводите по СБП без ввода других реквизитов</p>
        <strong>Перевести по УИН</strong>
      </div>
      <Account />
      <div className="example-field">Счёт получателя</div><small>20 цифр</small>
      <div className="example-field">БИК или банк получателя</div><small>9 цифр или название банка</small>
      <p className="example-row"><InformationCircle24Icon />Тарифы и лимиты</p>
      <small>Заполните поля для расчёта комиссии</small>
      <small>Перевод в Альфа-Банк поступит мгновенно, в другой банк от нескольких минут до 3 рабочих дней</small>
    </Example>
  );
}

const benefits = [
  ["azm_01_theft", "Кража данных карты или наличных"],
  ["azm_02_transfer", "Обман при переводах"],
  ["azm_03_credit", "Кредит без вашего согласия"],
  ["azm_04_card", "Карты близких в Альфа-Банке"],
  ["azm_05_account_off", "Ваши счета в любом банке"],
];
const plans = [["Максимальный", 399, 499], ["Расширенный", 279, 349], ["Оптимальный", 199, 249], ["Базовый", 119, 149]];

export function PolicyScreen(props: Props) {
  return (
    <Example {...props} title="Страхование">
      <h2 data-sheet-title>Выбор полиса</h2>
      <p className="policy-lead">Дешевле в первые 3 месяца</p>
      {plans.map(([name, price, old], index) => (
        <section key={name} className="policy-plan">
          <h3>{name}</h3>
          <p>{price} ₽ в месяц  <s>{old} ₽</s></p>
          {index === 0 && <>
            <p className="policy-limit">Выплаты до 500 000 ₽</p>
            {benefits.map(([image, text]) => <div key={image}><img alt="" src={art(image)} />{text}</div>)}
            <strong>Подробные условия</strong>
          </>}
        </section>
      ))}
    </Example>
  );
}

export function ConfirmationScreen(props: Props) {
  return (
    <Example {...props} title="Страхование">
      <h2 data-sheet-title>Подтверждение</h2>
      <p className="confirmation-lead">Защита денег от мошенников</p>
      <Account label="Откуда списать" />
      <section className="confirmation-card">
        <div><span>₽</span><p>Стоимость полиса<br />399 ₽ в месяц</p><ChevronUpLine24Icon /></div>
        <small>Стоимость с 4 месяца</small>499 ₽ в месяц
        <small>Ваша выгода</small>Дешевле в первые 3 месяца
      </section>
      <section className="confirmation-card">
        <div><span><ShieldLine24Icon /></span><p>Все условия<br />Подробнее о страховке</p><ChevronUpLine24Icon /></div>
        <small>Максимальная выплата</small>500 000 ₽
        <small>Дата начала полиса</small>01.01.2027
        <small>Срок страхования</small>1 месяц с автопродлением
      </section>
      <section className="confirmation-card">
        <div>Документы · 3 файла<ChevronUpLine24Icon /></div>
        <p>КИД и Полис-оферта</p><p>Поручение на перевод</p><p>Условия страхования</p>
      </section>
      <div className="example-field">Email</div>
      <small>Пришлём информацию на эту почту</small>
    </Example>
  );
}
