import { useLayoutEffect, useState, type RefObject } from "react";
import type { Motion } from "./MotionControls";

export function useProgressiveDock(bar: RefObject<HTMLDivElement | null>, enabled:boolean,
  row:"primary"|"secondary"|"horizontal"|"none", text:string, width:number,
  tabs:boolean, trail:boolean, motion:Motion) {
  const [layout,setLayout] = useState({nav:true,fab:true,lines:1});
  const {compactTab,compactFab,buttonHeight,gap} = motion;
  useLayoutEffect(()=>{
    if (!enabled || row==="horizontal" || row==="none") return;
    const label = bar.current?.querySelector<HTMLElement>(".sticky-footer__"+row+" .sticky-footer__btn-label");
    if (!label) return;
    function measure() {
      if (!label) return;
      const probe = label.cloneNode(true) as HTMLElement;
      probe.style.cssText = "position:absolute;visibility:hidden;display:block;max-width:none;-webkit-line-clamp:unset";
      label.after(probe);
      const line = parseFloat(getComputedStyle(probe).lineHeight);
      const options = [[tabs,trail],[tabs,false],[false,false]].map(([nav,fab])=>{
        const extra = Math.max(0,(nav?compactTab:0)-buttonHeight,(fab?compactFab:0)-buttonHeight)/2;
        // Screen margins, island padding and button padding total 20px on each side.
        const space = width-40-(nav?compactTab+gap+extra:0)-(fab?compactFab+gap+extra:0);
        probe.style.width = Math.max(1,space)+"px";
        return {nav,fab,lines:Math.ceil(probe.scrollHeight/line)};
      });
      probe.remove();
      // Prefer one line, then preserve as much navigation as possible on two.
      setLayout(options.find(o=>o.lines===1) ?? options.find(o=>o.lines===2) ?? options[2]);
    }
    measure();
    document.fonts.addEventListener("loadingdone",measure);
    return ()=>document.fonts.removeEventListener("loadingdone",measure);
  },[bar,enabled,row,text,width,tabs,trail,compactTab,compactFab,buttonHeight,gap]);
  if (row==="horizontal") return {nav:false,fab:false,reason:"Обе кнопки остаются в ряд. Навигация скрывается."};
  if (row==="none") return {nav:tabs,fab:false,reason:tabs?"Таббар сворачивается в одну иконку.":"Нет кнопок для совмещения с навигацией."};
  const controls = layout.nav ? (layout.fab?"Таббар и трейл":"Только таббар") : layout.fab?"Только трейл":"Полная ширина";
  const lines = layout.lines>2?"две строки с многоточием":layout.lines===2?"две строки":"одна строка";
  return {...layout,reason:controls+" · "+(row==="secondary"?"Secondary":"Primary")+" · "+lines};
}
