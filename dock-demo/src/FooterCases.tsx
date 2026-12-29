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
const presets: Case[] = [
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

// Rank measured groups on the same base of 441 screens. The survey
// reports cumulative note thresholds, so split them into disjoint ranges.
function frequencyGroup(item: Case) {
  if (!item.primary) return {share:3.9, label:"Без кнопок"};
  if (item.actions) return {share:8.4, label:"3+ кнопки"};
  if (item.secondary) return item.horizontal
    ? {share:100/441, label:"2 в ряд"}
    : {share:100*41/441, label:"2 в столбец"};
  if (!item.subtitle) return {share:75.3, label:"Одна кнопка"};
  if (item.subtitle.length<=60) return {share:14.5*.39, label:"Подпись ≤60 зн."};
  if (item.subtitle.length<=80) return {share:14.5*(.50-.39), label:"Подпись 61–80 зн."};
  if (item.subtitle.length<=100) return {share:14.5*(.66-.50), label:"Подпись 81–100 зн."};
  return {share:100*22/441, label:"Подпись >100 зн."};
}

export const cases = presets.map(item=>({...item, group:frequencyGroup(item)}))
  .sort((a,b)=>b.group.share-a.group.share);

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

export function FooterCases({current, apply}: {current?:Case; apply:(item:typeof cases[number])=>void}) {
  return <div className="case-picker">
    <div className="case-label">Кейсы</div>
    <Select block size={40} aria-label="Кейсы" placeholder="Свои настройки"
      selected={current?.key ?? null}
      valueRenderer={()=>current ? <span className="case-title">{title(current)}</span> : "Свои настройки"}
      options={cases.map(item=>({key:item.key, content:
        <span className="case-option">
          <strong>{title(item)}</strong>
          <span>{item.group.label} · {item.group.share.toFixed(1).replace(".",",")}% экранов</span>
        </span>}))}
      onChange={({selected})=>{
        const item = cases.find(c=>c.key===selected?.key);
        if(item) apply(item);
      }}/>
    {current && <small>{current.frequency}</small>}
  </div>;
}
