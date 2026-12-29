import { Select } from "@alfalab/core-components-select";
import type { StickyFooterPart } from "./components/StickyFooter";

type Case = {
  key: string;
  scenario?: string;
  primary: string;
  secondary?: string;
  subtitle?: string;
  horizontal?: boolean;
  actions?: boolean;
};

const shortNote = "Вы принимаете условия программы лояльности";
const mediumNote = "Нажимая «Продолжить», вы соглашаетесь с условиями обслуживания и тарифами банка.";
const longNote = "Нажимая «Продолжить», подтверждаю, что ознакомился с условиями обслуживания и тарифами банка, согласен с ними и даю согласие на обработку моих персональных данных Альфа-Банком.";

// Shares refer to button counts across all 441 screens.
const groups: {label:string; items:Case[]}[] = [
  {label:"Одна кнопка · 75,3% экранов", items:[
    {key:"short", primary:"Продолжить"},
    {key:"payment", primary:"Оплатить 1 200 ₽"},
    {key:"long", primary:"Подтвердить оплату"},
    {key:"cashback", primary:"Подключить", subtitle:shortNote},
    {key:"terms", primary:"Продолжить", subtitle:mediumNote},
    {key:"legal", primary:"Продолжить", subtitle:longNote},
  ]},
  {label:"Две кнопки · 12,5% экранов", items:[
    {key:"pair", primary:"Подтвердить оплату", secondary:"Изменить реквизиты"},
    {key:"pair-note", primary:"Продолжить", secondary:"Назад", subtitle:mediumNote},
    {key:"row", primary:"Подтвердить оплату", secondary:"Изменить реквизиты", horizontal:true},
  ]},
  {label:"Три и более кнопок · 8,4% экранов", items:[
    {key:"actions", primary:"Сохранить подписку", actions:true},
  ]},
  {label:"Без кнопок · 3,9% экранов", items:[
    {key:"empty", primary:""},
  ]},
  {label:"Краевые кейсы", items:[
    {key:"edge-ip", scenario:"Счёт для ИП", primary:"Открыть счёт для ИП онлайн", secondary:"Открыть счёт через менеджера"},
    {key:"edge-salary", scenario:"Госуслуги", primary:"Дать согласие на Госуслугах", secondary:"Стать зарплатным клиентом"},
    {key:"edge-account", scenario:"Открытие счёта", primary:"Открыть счёт онлайн", secondary:"Открыть счёт через менеджера"},
  ]},
];


export const cases = groups.flatMap(group=>group.items);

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
  if (item.scenario && item.secondary) {
    return `${item.scenario} · ${length + item.secondary.length} зн. (${length} + ${item.secondary.length})`;
  }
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
      options={groups.map(({label,items})=>({
        label,
        options:items.map(item=>({key:item.key, content:
          <span className="case-option">{title(item)}</span>}))
      }))}
      onChange={({selected})=>{
        const item = cases.find(c=>c.key===selected?.key);
        if(item) apply(item);
      }}/>
  </div>;
}
