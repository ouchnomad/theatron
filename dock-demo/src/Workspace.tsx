import { useProgressiveDock } from "./useProgressiveDock";
import { useAdaptiveDock } from "./useAdaptiveDock";
import { CaptionSelect, defaultNote, cases, caseParts, FooterCases } from "./FooterCases";
import { musicFrame } from "./musicMotion";
import { MotionControls, initialMotion } from "./MotionControls";
import { useState, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Segment, SegmentedControl } from "@alfalab/core-components-segmented-control";
import { Select } from "@alfalab/core-components-select";
import { Tag } from "@alfalab/core-components-tag";
import { StickyFooter, type StickyFooterPart } from "./components/StickyFooter";
import { FAB_SRC, TAB_ITEMS } from "./components/tabs";
import { useTabBarScrollCollapse } from "./hooks/useTabBarScrollCollapse";
import { useSuperAppScrollLayout } from "./hooks/useSuperAppScrollLayout";
import { DummyScreen } from "./screens/DummyScreen";
import "./components/MobileFrame.css";
import "./screens/MobileScreen.css";
import "./DockDemo.css";
import "./Workspace.css";

const devices = [
  [390,844,"19,8"], [393,852,"18,3"], [440,956,"13,9"], [402,874,"13,7"],
  [430,932,"11,2"], [414,896,"7,6"], [428,926,"5,6"], [375,812,"4,4"],
  [320,693,"1,8"], [375,812,"1,3"],
] as const;
const parts = ["primary","secondary","subtitle","actions"] as const;
const labels = ["Primary","Secondary","Подпись","Actions"];

function Segments({label, items, index, select}: {
  label: string; items: string[]; index: number; select: (index: number) => void;
}) {
  return <div className="workspace__segmented-control" role="group" aria-label={label}>
    <SegmentedControl shape="rounded" size={32} selectedId={String(index)}
      onChange={id => select(Number(id))}>
      {items.map((title,i) => <Segment key={title} id={String(i)} title={title}/>)}
    </SegmentedControl>
  </div>;
}

export function DockDemo() {
  const [device,setDevice] = useState(0);
  const [width,height] = devices[device];
  const [mechanic,setMechanic] = useState("minimize");
  const adaptive = mechanic==="adaptive";
  const [allowSecondary,setAllowSecondary] = useState(false);
  const [allowActions,setAllowActions] = useState(true);
  const [visible,setVisible] = useState(true);
  const [content,setContent] = useState<StickyFooterPart[]>(caseParts(cases[0]));
  const [vertical,setVertical] = useState(false);
  const [solid,setSolid] = useState(false);
  const [texts,setTexts] = useState({primary:"Продолжить",secondary:"Назад",subtitle:defaultNote});
  const [compressPair,setCompressPair] = useState(true);
  const currentCase = cases.find(item=>{
    if (!visible || !item.primary) return !visible && !item.primary && !content.length;
    const parts = caseParts(item);
    return parts.length===content.length && parts.every(p=>content.includes(p))
      && item.primary===texts.primary && (!item.subtitle || item.subtitle===texts.subtitle)
      && (!item.secondary || (item.secondary===texts.secondary && vertical===!item.horizontal));
  });
  const applyCase = (item:typeof cases[number])=>{
    setAllowSecondary(false);
    setAllowActions(!item.actions);
    setVisible(!!item.primary);
    setContent(caseParts(item));
    setTexts({primary:item.primary || cases[0].primary,secondary:item.secondary ?? "Назад",subtitle:item.subtitle ?? defaultNote});
    setVertical(!!item.secondary && !item.horizontal);
    setCompressPair(!item.secondary || !!item.scenario);
  };
  const counts = [0,2,3,4];
  const [count,setCount] = useState(4);
  const [trail,setTrail] = useState(true);
  const [normalFold,setNormalFold] = useState(true);
  const [unifiedFold,setUnifiedFold] = useState(false);
  const [swapFold,setSwapFold] = useState(false);
  const [active,setActive] = useState(3);
  const viewport = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [scale,setScale] = useState(1);
  const [footerHeight,setFooterHeight] = useState(0);
  useSuperAppScrollLayout(viewport);
  const shown = visible && content.length > 0;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([{contentRect:r}]) =>
      setScale(Math.min(1,r.width/(width+20),r.height/(height+20))));
    observer.observe(preview.current!);
    return () => observer.disconnect();
  },[width,height]);
  useLayoutEffect(() => {
    const footer = bar.current?.querySelector<HTMLElement>(".sticky-footer");
    if (!footer) return;
    const observer = new ResizeObserver(() => setFooterHeight(footer.offsetHeight));
    observer.observe(footer);
    return () => observer.disconnect();
  },[shown]);
  const [settings,setSettings] = useState(initialMotion);
  const decision = useAdaptiveDock({bar,enabled:adaptive,shown,content,width,tabs:count>0,
    trail,foldTrail:unifiedFold,vertical,allowSecondary,allowActions,motion:settings.unified,dots:settings.dots,texts});
  const progressive = mechanic==="progressive";
  const pair = content.includes("primary") && content.includes("secondary");
  const row = !shown ? "none" : pair && !vertical ? "horizontal" : content.includes("secondary") ? "secondary" : content.includes("primary") ? "primary" : "none";
  const progressiveMotion = {...settings.unified,buttonHeight:Math.max(48,settings.unified.buttonHeight)};
  const plan = useProgressiveDock(bar,progressive,row,row==="secondary"?texts.secondary:texts.primary,width,count>0,trail,progressiveMotion);
  const dismiss = progressive && !!count && !plan.nav;
  const unified = (progressive && shown) || mechanic==="unified" || (adaptive && shown && decision.kind!=="collapse");
  const more = mechanic==="collapse" || (adaptive && decision.kind==="collapse");
  const swap = shown && mechanic==="swap";
  const foldTrail = progressive ? !plan.fab : adaptive && (!shown || more) ? true : unified ? unifiedFold : swap ? swapFold : normalFold;
  const setFoldTrail = unified || adaptive ? setUnifiedFold : swap ? setSwapFold : setNormalFold;
  const fixed = progressive ? !count && !trail && !(shown && content.includes("actions")) : adaptive ? decision.kind==="fixed" : shown && pair && !compressPair;
  const mode = unified && shown ? "unified" : swap ? "swap" : shown ? (more ? "dots" : "dock") : (more ? "single" : "shrink");
  const motionKey = adaptive && shown && !pair ? "unified" : mode;
  const motion = progressive && shown ? progressiveMotion : settings[motionKey];
  const [music,setMusic] = useState(true);
  const recorded = music;
  const {progress:live,expand,openingWeight} = useTabBarScrollCollapse(!fixed && (shown || !!count || trail),viewport,motion.collapseMs,motion.expandMs,shown,recorded,!more && !dismiss);
  const time = fixed ? 0 : motion.locked ? motion.progress/100 : live;
  const frame = recorded ? musicFrame(time, openingWeight) : null;
  const progress = frame ? (shown ? frame.squeeze : frame.tabs) : time;
  const compact = progress > .5;
  const stacked = vertical && pair;
  const hideNav = more;
  const separateMore = shown && hideNav && (stacked || (!pair && content.includes("actions")));
  const ease = (t:number) => t*t*(3-2*t);
  const dock = mode === "dock" || swap;
  const tabSize = motion.compactTab;
  // The glass surfaces can cross. Neither track waits for the other.
  const shrink = frame?.tabs ?? (shown ? progress : ease(Math.min(1,progress/.65)));
  const sizeProgress = dock ? progress : shrink;
  const currentTab = 62+(tabSize-62)*sizeProgress;
  const fab = 62+(motion.compactFab-62)*sizeProgress;
  const trailWidth = trail ? (fab+8)*(foldTrail && !dock ? 1-shrink : 1) : 0;
  const expandedWidth = width-24-(trail ? 70 : 0);
  const navWidth = (expandedWidth-(trail ? fab-62 : 0))*(1-shrink)+currentTab*shrink;
  // The island already contributes 4 px between its edge and the buttons.
  const gap = unified ? motion.gap-4 : motion.gap;
  const left = (currentTab+gap)*progress;
  const right = ((dock ? fab : motion.compactFab)+gap)*progress;
  const clearance = frame && !shown ? 6*(frame.drop-frame.tabs) : 0;
  // Give closing an immediate downward velocity, retaining the recorded
  // spring at the end and the original opening trajectory on the way back.
  const drop = frame?.footerDrop ?? progress;
  const lift = count || trail ? 72*(1-drop) : 0;
  const button = 56+(motion.buttonHeight-56)*progress;
  const dot = 56+(motion.moreSize-56)*progress;
  const hasDots = shown && hideNav && (pair || separateMore);
  const rowHeight = hasDots ? Math.max(button,dot) : button;
  const stackHeight = progressive && stacked ? button+8 : stacked ? 64*(1-progress)*(separateMore ? 1 : 1+.72*progress) : 0;
  // Align both compact controls above the actual top of the footer, including
  // optional actions and wrapped captions. The bar center is 32px from its base.
  const radius = Math.max(count && !dismiss ? motion.compactTab : 0,trail && !foldTrail ? motion.compactFab : 0)/2;
  const targetHeight = footerHeight - stackHeight + (pair || content.includes("primary") || content.includes("secondary") ? (motion.buttonHeight-button)/2 : 0);
  const rise = swap && radius ? (targetHeight + motion.gap + radius - 32)*drop : 0;
  // Cross-fade the surfaces independently of the controls they contain.
  const keepTrail = trail && !foldTrail;
  const joined = unified && (shown || (count && keepTrail))
    ? ease(Math.max(0,Math.min(1,((shown ? drop : shrink)-.45)/.55))) : 0;
  const rowSize = Math.max(shown ? rowHeight+8 : 0,2*radius+8);
  const outerPad = (rowSize-(shown ? rowHeight : 2*radius))/2*joined;
  const padLeft = count ? outerPad : 0;
  const padRight = keepTrail ? outerPad : 0;
  const groupInset = shown ? 0 : (width-24-currentTab-fab-8-motion.gap)/2*joined;
  const style = {
    "--joined":joined, "--group-inset":groupInset+"px",
    "--nav-inset":(groupInset+padLeft)+"px",
    "--fab-inset":(groupInset+padRight)+"px",
    "--surface-height":(shown ? Math.max(footerHeight+rowSize-rowHeight-8,rowSize) : rowSize)+"px",
    "--surface-bottom":((64-rowSize)/2+lift)+"px",
    "--clearance":(clearance-rise)+"px",
    "--nav-width":(hideNav ? expandedWidth : navWidth)+"px",
    "--tab-size":(hideNav ? 62 : currentTab)+"px",
    "--glyph-scale":!more ? currentTab/62 : 1,
    "--trail-shrink":shrink,
    "--tab-end":tabSize+"px", "--fab":fab+"px",
    "--exit":motion.exitExtra+"px",
    "--button":button+"px", "--dot":dot+"px", "--row-height":rowHeight+"px",
    "--nav-exit":frame && hideNav ? Math.max(frame.tabs, Math.min(1,frame.drop)) : progress,
    "--collapse":progress, "--shrink":hideNav ? 0 : shrink, "--lift":lift+"px",
    "--row":separateMore ? ease(Math.min(1,progress/.72)) : 1-(1-Math.min(1,progress/.4))**3,
    "--stack-height":stackHeight+"px",
    "--actions-track":(1-progress)+"fr",
    "--reserve":(shown ? 44+Math.max(lift+footerHeight,rise ? rise+32+radius : 0) : count || trail ? 108 : 44)+"px",
    "--left":(count && !dismiss && !hideNav && !swap ? left+padLeft : 0)+"px",
    "--right":(trail && !foldTrail && !swap ? right+padRight : 0)+"px",
    "--trail":trailWidth+"px",
  } as CSSProperties;
  return <main className="dock-demo workspace" style={style}>
    <div className="workspace__preview" ref={preview}>
      <div className="mobile-frame__device" style={{width:width+20,height:height+20,transform:"scale("+scale+")"}}>
        <div className="mobile-frame__screen">
          <div className="mobile-screen mobile-screen--figma">
            <div className="mobile-screen__viewport" ref={viewport}><DummyScreen/></div>
            <div ref={bar} className="dock-demo__bar" data-progressive={progressive} data-dismiss={dismiss} data-minimize={(mode==="dock" || mode==="unified")} data-unified={unified} data-solid={solid && shown} data-pair={pair} data-more={hideNav} data-stacked={stacked}>
              {count > 0 && <nav inert={(hideNav || dismiss) && compact} aria-label="Разделы">
                {TAB_ITEMS.slice(0,count).map((item,i) => {
                  const current = i === Math.min(active,count-1);
                  const expands = compact && !more && !dismiss && current;
                  return <button key={item.key} aria-label={expands ? "Развернуть таббар" : item.label} aria-pressed={current}
                    hidden={!more && shrink===1 && !current} disabled={!more && compact && !current}
                    onClick={() => expands ? expand() : setActive(i)}>
                    {item.icon}<span>{item.label}</span>
                  </button>;
                })}
              </nav>}
              {shown && <StickyFooter version="to-be" content={content} subtitleText={texts.subtitle}
                primaryLabel={texts.primary} secondaryLabel={texts.secondary} labelMode="multiline"
                actionsInert={(mode==="dock" || mode==="unified") && compact} separateMore={separateMore} onExpand={hideNav && compact && (pair || separateMore) ? expand : undefined}
                background={solid ? "solid" : "glass"} topGap={20} bottomPadding={0}/>}
              {trail && <img src={FAB_SRC} alt="Ассистент" data-fold={foldTrail}/>}
            </div>
            <div className="mobile-screen__home-area" data-system="ios"><span className="mobile-screen__home-indicator"/></div>
          </div>
        </div>
      </div>
    </div>
    <aside className="workspace__sidebar" aria-label="Настройки">
      <section><h2>Устройство</h2>
        <Select block size={40} aria-label="Устройство" selected={String(device)}
          options={devices.map(([w,h,p],i)=>({key:String(i), content:w+" × "+h+" · "+p+"%"}))}
          onChange={({selected})=>selected && setDevice(Number(selected.key))}/>
      </section>
      <section><h2>Вариант реализации</h2>
        <Select block size={40} aria-label="Вариант реализации" selected={mechanic}
          options={[{key:"minimize",content:"Минимизация"},{key:"unified",content:"Минимизация единая"},{key:"progressive",content:"Прогрессивная минимизация"},{key:"adaptive",content:"Адаптивная минимизация"},{key:"collapse",content:"Сворачивание"},{key:"swap",content:"Таббар над футером"}]}
          onChange={({selected})=>selected && setMechanic(String(selected.key))}/>
        <FooterCases current={currentCase} apply={applyCase}/>
        {progressive && <div role="status" className="case-label">{plan.reason}</div>}
        {adaptive && <div role="status" className="case-label">{decision.kind==="fixed" && "Без сжатия. "}{decision.reason}</div>}
        <Segments label="Видимость футера" items={["С футером","Без футера"]} index={+!visible} select={i=>{setVisible(!i); if(!i && !content.length) setContent(["primary"]);}}/>
      </section>
      {visible && <section><h2>Футер</h2>
        <div className="workspace__footer-tags" role="group" aria-label="Состав футера">
          {parts.map((part,i)=><Tag key={part} size={32} shape="rounded" view="filled" checked={content.includes(part)}
            onClick={()=>setContent(prev=>prev.includes(part) ? prev.filter(p=>p!==part) : [...prev,part])}>{labels[i]}</Tag>)}
        </div>
        <Segments label="Расположение кнопок" items={["Горизонтально","Вертикально"]} index={+vertical} select={i=>setVertical(!!i)}/>
        {adaptive && pair && !content.includes("actions") && <Segments label="Secondary" items={["Всегда видна","В троеточие"]} index={+allowSecondary} select={i=>setAllowSecondary(!!i)}/>}
        {adaptive && !pair && content.includes("actions") && <Segments label="Actions" items={["Всегда видны","Скрывать"]} index={+allowActions} select={i=>setAllowActions(!!i)}/>}
        {!adaptive && !progressive && pair && <Segments label="Сжатие при скролле" items={["Без сжатия","Со сжатием"]} index={+compressPair} select={i=>setCompressPair(!!i)}/>}
        {parts.map((part,i)=>part!=="actions" && content.includes(part) && (
          part==="subtitle" ? <CaptionSelect key={part} value={texts.subtitle}
            onChange={subtitle=>setTexts({...texts,subtitle})}/> :
          <label key={part}><span>{labels[i]} · {Array.from(texts[part]).length} зн.</span>
            <input value={texts[part]} onChange={e=>setTexts({...texts,[part]:e.target.value})}/>
          </label>
        ))}
        <Segments label="Фон футера" items={["Стекло","Заливка"]} index={+solid} select={i=>setSolid(!!i)}/>
      </section>}
      <section><h2>Таббар</h2>
        <Segments label="Количество кнопок" items={counts.map(String)} index={counts.indexOf(count)} select={i=>setCount(counts[i])}/>
        <Segments label="Трейл" items={["С трейлом","Без трейла"]} index={+!trail} select={i=>setTrail(!i)}/>
        {!progressive && trail && !(adaptive && (!shown || pair)) && <Segments label="Поведение трейла" items={["Трейл всегда","Сворачивается"]} index={+(adaptive ? unifiedFold : foldTrail)} select={i=>setFoldTrail(!!i)}/>}
      </section>
      {!fixed && <MotionControls minButtonHeight={progressive ? 48 : undefined} mode={motionKey} motion={motion} progress={time}
        profile={<Segments label="Движение" items={["Исходная","Apple Music"]} index={+music} select={i=>setMusic(!!i)}/>}
        tabs={count>0} trail={trail && (progressive || !(adaptive && shown && !pair ? unifiedFold : foldTrail))} dots={hasDots}
        buttons={shown && (content.includes("primary") || content.includes("secondary"))}
        update={patch=>setSettings(prev=>({...prev,[motionKey]:{...prev[motionKey],...patch}}))}/>}
    </aside>
  </main>;
}
