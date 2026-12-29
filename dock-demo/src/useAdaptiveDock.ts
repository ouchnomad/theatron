import { useLayoutEffect, useState, type RefObject } from "react";
import type { Motion } from "./MotionControls";
import type { StickyFooterPart } from "./components/StickyFooter";

type Options = {
  bar: RefObject<HTMLDivElement | null>;
  enabled: boolean;
  shown: boolean;
  content: StickyFooterPart[];
  width: number;
  tabs: boolean;
  trail: boolean;
  foldTrail: boolean;
  vertical: boolean;
  allowSecondary: boolean;
  allowActions: boolean;
  motion: Motion;
  dots: Motion;
  texts: {primary:string; secondary:string; subtitle:string};
};

// Measure the destination independently of the current animation frame.
export function useAdaptiveDock({bar,enabled,shown,content,width,tabs,trail,foldTrail,
  vertical,allowSecondary,allowActions,motion,dots,texts}:Options) {
  const [result,setResult] = useState({fits:true, saves:true});
  const pair = content.includes("primary") && content.includes("secondary");
  const actions = content.includes("actions");
  const keepTrail = trail && !foldTrail;
  const radius = Math.max(tabs ? motion.compactTab : 0,keepTrail ? motion.compactFab : 0);
  const pad = 4 + Math.max(0,radius-motion.buttonHeight)/2;
  const inset = (size:number)=>size + motion.gap + pad - 4;
  // 12px screen margin, 4px island padding and 4px button padding per side.
  const available = width - 40 - (pair ? dots.moreSize + 4 :
    (tabs ? inset(motion.compactTab) : 0) + (keepTrail ? inset(motion.compactFab) : 0));
  const height = pair ? dots.buttonHeight : motion.buttonHeight;
  useLayoutEffect(()=>{
    const root = bar.current;
    if (!enabled || !shown || !root) return;
    function measure() {
      const label = root?.querySelector<HTMLElement>(".sticky-footer__primary .sticky-footer__btn-label")
        ?? root?.querySelector<HTMLElement>(".sticky-footer__secondary .sticky-footer__btn-label");
      let fits = true;
      if (label) {
        const probe = label.cloneNode(true) as HTMLElement;
        probe.style.cssText = "position:absolute;visibility:hidden;display:block;max-width:none;line-clamp:none;-webkit-line-clamp:unset";
        probe.style.width = Math.max(1,available)+"px";
        label.after(probe);
        fits = probe.scrollHeight <= Math.min(height-8,2*parseFloat(getComputedStyle(probe).lineHeight));
        probe.remove();
      }
      const note = root?.querySelector<HTMLElement>(".sticky-footer__subtitle")?.offsetHeight ?? 0;
      const actionHeight = root?.querySelector<HTMLElement>(".sticky-footer__actions")?.scrollHeight ?? 0;
      const expanded = (tabs || trail ? 72 : 0) + 64 + (pair && vertical ? 64 : 0)
        + actionHeight + (note ? note+4 : 0);
      const compact = Math.max(height,pair ? dots.moreSize : radius) + 8 + (note ? note+4 : 0);
      setResult({fits,saves:!note || (expanded-compact)*3 >= expanded});
    }
    measure();
    document.fonts.addEventListener("loadingdone",measure);
    return ()=>document.fonts.removeEventListener("loadingdone",measure);
  },[enabled,shown,bar,content,texts,available,height,width,radius,pair,dots.moreSize,actions,vertical,tabs,trail]);

  const fixed = (reason:string)=>({kind:"fixed",reason});
  if (!shown && !tabs && !trail) return fixed("Навигация и футер отключены.");
  if (!shown) return {kind:"tabs",reason:"Без футера сворачивается только навигация."};
  if (!tabs && !trail && !actions && !pair) return fixed("Нет навигации для сжатия.");
  if (actions && (!allowActions || pair)) return fixed("Все действия остаются видимыми.");
  if (!content.includes("primary") && !content.includes("secondary")) return fixed("Сохраняем футер без основной кнопки.");
  if (pair && !allowSecondary) return fixed("Обе кнопки остаются видимыми.");
  if (!result.saves) return fixed("С подписью экономия высоты меньше трети.");
  if (!result.fits) return pair || actions
    ? fixed("Для текста нужно больше двух строк. Сохраняем исходную ширину.")
    : {kind:"collapse",reason:"Таббар уезжает вниз, чтобы кнопка сохранила полную ширину."};
  if (pair) return {kind:"collapse",reason:"Secondary скрывается за троеточием."};
  return {kind:"unified",reason:actions ? "Единая подложка. Actions скрываются при скролле." :
    "Единая подложка. Текст помещается в две строки или меньше."};
}
