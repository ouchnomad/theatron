import { musicFrame } from "./musicMotion";
import { MotionControls, initialMotion } from "./MotionControls";
import { useState, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Segment, SegmentedControl } from "@alfalab/core-components-segmented-control";
import { Select } from "@alfalab/core-components-select";
import { Tag } from "@alfalab/core-components-tag";
import { StickyFooter, SUBTITLE, type StickyFooterPart } from "./components/StickyFooter";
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
  const [more,setMore] = useState(false);
  const [visible,setVisible] = useState(true);
  const [content,setContent] = useState<StickyFooterPart[]>(["primary","secondary"]);
  const [vertical,setVertical] = useState(false);
  const [solid,setSolid] = useState(false);
  const [texts,setTexts] = useState({primary:"Продолжить",secondary:"Назад",subtitle:SUBTITLE});
  const counts = [0,2,3,4];
  const [count,setCount] = useState(4);
  const [trail,setTrail] = useState(true);
  const [foldTrail,setFoldTrail] = useState(true);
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
  const mode = shown ? (more ? "dots" : "dock") : (more ? "single" : "shrink");
  const motion = settings[mode];
  const [music,setMusic] = useState(true);
  const recorded = music;
  const {progress:live,expand,openingWeight} = useTabBarScrollCollapse(shown || !!count || trail,viewport,motion.collapseMs,motion.expandMs,mode==="dock",recorded,!more);
  const time = motion.locked ? motion.progress/100 : live;
  const frame = recorded ? musicFrame(time, openingWeight) : null;
  const progress = frame ? (shown ? frame.squeeze : frame.tabs) : time;
  const compact = progress > .5;
  const pair = content.includes("primary") && content.includes("secondary");
  const stacked = vertical && pair;
  const hideNav = more;
  const iconsOnly = !shown && !more;
  const separateMore = shown && hideNav && (stacked || (!pair && content.includes("actions")));
  const ease = (t:number) => t*t*(3-2*t);
  const dock = mode === "dock";
  const tabSize = iconsOnly ? motion.tabHeight+8 : motion.compactTab;
  // Keep the tab bar contracting all the way to the final frame. Once the
  // rows meet, the footer follows the moving right edge of the tab bar.
  const cross = .24;
  const clear = 1 - Math.max(0,1-progress/cross)**2;
  // The recording merges glass surfaces. Our two-button footer must instead
  // have a clear lane before it crosses the navigation row.
  const approach = !shown ? 0 : ease(Math.min(1,Math.max(0,(frame?.drop ?? 0)/.17)));
  const shrink = frame ? Math.max(frame.tabs,approach) : dock ? clear : ease(Math.min(1,progress/.65));
  const sizeProgress = dock ? progress : shrink;
  const currentTab = 62+(tabSize-62)*sizeProgress;
  const fab = 62+(motion.compactFab-62)*sizeProgress;
  const trailWidth = trail ? (fab+8)*(foldTrail && !dock ? 1-shrink : 1) : 0;
  const expandedWidth = width-24-(trail ? 70 : 0);
  const travel = Math.min(64,(expandedWidth-tabSize)*.32);
  const remaining = frame ? Math.min(42,travel)*(shrink-frame.tabs) : dock ? travel*(clear-progress) : 0;
  const navWidth = (expandedWidth-(trail ? fab-62 : 0))*(1-shrink)+currentTab*shrink+remaining;
  const inset = frame ? Math.max(frame.squeeze,approach) : shrink;
  const left = (currentTab+motion.gap)*inset+remaining;
  const right = ((dock ? fab : motion.compactFab)+motion.gap)*inset;
  // The footer tracks progress directly. Move the lower row out of its path
  // until the horizontal gap opens, then settle it back onto the dock baseline.
  const settle = ease(Math.max(0,(progress-cross)/(1-cross)));
  // Without a footer only the tab track sets width. Keep a small vertical
  // spring on the shared baseline as the compact icons settle.
  const bare = frame && !shown;
  const clearance = bare ? 6*(frame.drop-frame.tabs) : frame ? 7*approach*(1-ease(Math.max(0,Math.min(1,(frame.drop-.17)/.83)))) : dock ? 11*clear*(1-settle) : 0;
  const drop = frame ? frame.drop : dock || hideNav ? progress : ease(Math.max(0,(progress-.38)/.62));
  const lift = count || trail ? 72*(1-drop) : 0;
  const button = 56+(motion.buttonHeight-56)*progress;
  const dot = 56+(motion.moreSize-56)*progress;
  const hasDots = shown && hideNav && (pair || separateMore);
  const rowHeight = hasDots ? Math.max(button,dot) : button;
  const bareEnd = iconsOnly ? Math.min(8+count*motion.compactSlot,
    width-24-(trail ? motion.compactFab+8 : 0)) : tabSize;
  const style = {
    "--clearance":clearance+"px",
    "--nav-width":hideNav ? expandedWidth+"px" : bare ? (expandedWidth + (bareEnd-expandedWidth)*shrink)+"px"
      : dock ? navWidth+"px" : undefined,
    "--tab-size":(hideNav ? 62 : currentTab)+"px",
    "--glyph-scale":dock ? currentTab/62 : 1,
    "--trail-shrink":shrink,
    "--tab-end":tabSize+"px", "--fab":fab+"px",
    "--count":count, "--slot":motion.compactSlot+"px", "--exit":motion.exitExtra+"px",
    "--button":button+"px", "--dot":dot+"px", "--row-height":rowHeight+"px",
    "--nav-exit":frame && hideNav ? Math.max(frame.tabs, Math.min(1,frame.drop)) : progress,
    "--collapse":progress, "--shrink":hideNav ? 0 : shrink, "--lift":lift+"px",
    "--row":separateMore ? ease(Math.min(1,progress/.72)) : 1-(1-Math.min(1,progress/.4))**3,
    "--stack-height":(stacked ? 64*(1-progress)*(separateMore ? 1 : 1+.72*progress) : 0)+"px",
    "--actions-track":(1-progress)+"fr",
    "--reserve":(shown ? 44+lift+footerHeight : count || trail ? 108 : 44)+"px",
    "--left":(count && !hideNav ? left : 0)+"px",
    "--right":(trail && !foldTrail ? right : 0)+"px",
    "--trail":trailWidth+"px",
  } as CSSProperties;
  return <main className="dock-demo workspace" style={style}>
    <div className="workspace__preview" ref={preview}>
      <div className="mobile-frame__device" style={{width:width+20,height:height+20,transform:"scale("+scale+")"}}>
        <div className="mobile-frame__screen">
          <div className="mobile-screen mobile-screen--figma">
            <div className="mobile-screen__viewport" ref={viewport}><DummyScreen/></div>
            <div ref={bar} className="dock-demo__bar" data-icons={iconsOnly} data-pair={pair} data-more={hideNav} data-stacked={stacked}>
              {count > 0 && <nav inert={hideNav && compact} aria-label="Разделы">
                {TAB_ITEMS.slice(0,count).map((item,i) => {
                  const current = i === Math.min(active,count-1);
                  const expands = compact && (dock ? current : iconsOnly && i===0);
                  return <button key={item.key} aria-label={expands ? "Развернуть таббар" : item.label} aria-pressed={current}
                    hidden={dock && progress===1 && !current} disabled={dock && compact && !current}
                    onClick={() => expands ? expand() : setActive(i)}>
                    {item.icon}<span>{item.label}</span>
                  </button>;
                })}
              </nav>}
              {shown && <StickyFooter version="to-be" content={content} subtitleText={texts.subtitle}
                primaryLabel={texts.primary} secondaryLabel={texts.secondary} labelMode="fade"
                separateMore={separateMore} onExpand={hideNav && compact && (pair || separateMore) ? expand : undefined}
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
        <Select block size={40} aria-label="Вариант реализации" selected={String(+more)}
          options={["Минимизация","Сворачивание"].map((content,i)=>({key:String(i),content}))}
          onChange={({selected})=>selected && setMore(selected.key==="1")}/>
        <Segments label="Видимость футера" items={["С футером","Без футера"]} index={+!visible} select={i=>setVisible(!i)}/>
      </section>
      {visible && <section><h2>Футер</h2>
        <div className="workspace__footer-tags" role="group" aria-label="Состав футера">
          {parts.map((part,i)=><Tag key={part} size={32} shape="rounded" view="filled" checked={content.includes(part)}
            onClick={()=>setContent(prev=>prev.includes(part) ? prev.filter(p=>p!==part) : [...prev,part])}>{labels[i]}</Tag>)}
        </div>
        <Segments label="Расположение кнопок" items={["Горизонтально","Вертикально"]} index={+vertical} select={i=>setVertical(!!i)}/>
        {parts.map((part,i)=>part!=="actions" && content.includes(part) && <label key={part}>{labels[i]}
          <input value={texts[part]} onChange={e=>setTexts({...texts,[part]:e.target.value})}/>
        </label>)}
        <Segments label="Фон футера" items={["Стекло","Заливка"]} index={+solid} select={i=>setSolid(!!i)}/>
      </section>}
      <section><h2>Таббар</h2>
        <Segments label="Количество кнопок" items={counts.map(String)} index={counts.indexOf(count)} select={i=>setCount(counts[i])}/>
        <Segments label="Трейл" items={["С трейлом","Без трейла"]} index={+!trail} select={i=>setTrail(!i)}/>
        {trail && <Segments label="Поведение трейла" items={["Трейл всегда","Сворачивается"]} index={+foldTrail} select={i=>setFoldTrail(!!i)}/>}
      </section>
      <MotionControls mode={mode} motion={motion} progress={time}
        profile={<Segments label="Движение" items={["Исходная","Apple Music"]} index={+music} select={i=>setMusic(!!i)}/>}
        tabs={count>0} trail={trail && !foldTrail} dots={hasDots}
        buttons={shown && (content.includes("primary") || content.includes("secondary"))}
        update={patch=>setSettings(prev=>({...prev,[mode]:{...prev[mode],...patch}}))}/>
    </aside>
  </main>;
}
