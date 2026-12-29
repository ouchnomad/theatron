import { Select } from "@alfalab/core-components-select";
import type { StickyFooterPart } from "./components/StickyFooter";

type Case = {
  key: string;
  primary: string;
  secondary?: string;
  subtitle?: string;
  horizontal?: boolean;
  actions?: boolean;
  frequency: string;
};

const shortNote = "Вы принимаете условия программы лояльности";
const mediumNote = "Нажимая «Продолжить», вы соглашаетесь с условиями обслуживания и тарифами банка.";
const longNote = "Нажимая «Продолжить», подтверждаю, что ознакомился с условиями обслуживания и тарифами банка, согласен с ними и даю согласие на обработку моих персональных данных Альфа-Банком.";

// Frequencies describe a single measured dimension, never the full combination.
export const cases: Case[] = [
  {key:"short", primary:"Продолжить", frequency:"≤10 знаков · 50% однокнопочных"},
  {key:"payment", primary:"Оплатить 1 200 ₽", frequency:"1 кнопка · 75,3% всех экранов"},
  {key:"long", primary:"Подтвердить оплату", frequency:"1 кнопка · 75,3% всех экранов"},
  {key:"cashback", primary:"Подключить", subtitle:shortNote, frequency:"≤60 знаков · 39% экранов с подписью"},
  {key:"terms", primary:"Продолжить", subtitle:mediumNote, frequency:"≤80 знаков · 50% экранов с подписью"},
  {key:"legal", primary:"Продолжить", subtitle:longNote, frequency:">100 знаков · 34,4% экранов с подписью"},
  {key:"pair", primary:"Подтвердить оплату", secondary:"Изменить реквизиты",
    frequency:"Вертикаль · 74,5% двухкнопочных"},
  {key:"pair-note", primary:"Продолжить", secondary:"Назад", subtitle:mediumNote,
    frequency:"2 кнопки · 12,5% всех экранов"},
  {key:"row", primary:"Подтвердить оплату", secondary:"Изменить реквизиты", horizontal:true,
    frequency:"Горизонталь · 1,8% двухкнопочных"},
  {key:"actions", primary:"Сохранить подписку", actions:true, frequency:"3+ кнопки · 8,4% всех экранов"},
  {key:"empty", primary:"", frequency:"0 кнопок · 3,9% всех экранов"},
];

export function caseParts(item: Case): StickyFooterPart[] {
  const parts: StickyFooterPart[] = [];
  if (item.primary) parts.push("primary");
  if (item.secondary) parts.push("secondary");
  if (item.subtitle) parts.push("subtitle");
  if (item.actions) parts.push("actions");
  return parts;
}

function title(item: Case) {
  if (!item.primary) return "Без кнопок";
  if (item.actions) return "Primary + 2 действия";
  const length = item.primary.length;
  const count = item.secondary
    ? "2 " + (item.horizontal ? "в ряд" : "в столбец") + " · " + length + "/" + item.secondary.length
    : "1 кнопка · " + length;
  return count + " зн. · " + (item.subtitle ? "подпись " + item.subtitle.length : "без подписи");
}

export function FooterCases({current, apply}: {current?:Case; apply:(item:Case)=>void}) {
  return <div className="case-picker">
    <div className="case-label">Кейсы</div>
    <Select block size={40} aria-label="Кейсы" placeholder="Свои настройки"
      selected={current?.key ?? null}
      valueRenderer={()=>current ? <span className="case-title">{title(current)}</span> : "Свои настройки"}
      options={cases.map(item=>({key:item.key, content:
        <span className="case-option">
          <strong>{title(item)}</strong>
          <span>{item.frequency}</span>
        </span>}))}
      onChange={({selected})=>{
        const item = cases.find(c=>c.key===selected?.key);
        if(item) apply(item);
      }}/>
    {current && <small>{current.frequency}</small>}
  </div>;
}
