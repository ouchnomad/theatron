const ranges = {
  collapseMs: ["Длительность сжатия",200,1600,20,"мс"],
  expandMs: ["Длительность раскрытия",200,1600,20,"мс"],
  compactTab: ["Компактный таб",36,62,1,"px"],
  compactFab: ["Компактный FAB",28,62,1,"px"],
  gap: ["Зазор в доке",0,20,1,"px"],
  buttonHeight: ["Высота кнопок",36,62,1,"px"],
  exitExtra: ["Запас уезда островка",24,160,1,"px"],
  moreSize: ["Размер троеточия",40,64,1,"px"],
  progress: ["Прогресс",0,100,1,"%"],
} as const;

type Key = keyof typeof ranges;
export type Motion = Record<Key, number> & {locked:boolean};
const base = {
  compactTab:54, compactFab:36,
  gap:8, buttonHeight:54, exitExtra:96, moreSize:56, locked:false, progress:0,
};
export const initialMotion = {
  shrink:{...base,compactTab:48,compactFab:48,collapseMs:400,expandMs:400},
  single:{...base,collapseMs:400,expandMs:400},
  dock:{...base,collapseMs:400,expandMs:400,compactTab:48,gap:4,buttonHeight:56,compactFab:48},
  unified:{...base,collapseMs:400,expandMs:400,compactTab:48,gap:8,buttonHeight:56,compactFab:48},
  swap:{...base,collapseMs:400,expandMs:400,compactTab:48,buttonHeight:56,compactFab:48,gap:8},
  dots:{...base,collapseMs:400,expandMs:400,compactTab:48,buttonHeight:56},
};

type Props = {
  minButtonHeight?:number;
  profile: React.ReactNode;
  mode:keyof typeof initialMotion; motion:Motion; progress:number;
  tabs:boolean; trail:boolean; buttons:boolean; dots:boolean;
  update:(patch:Partial<Motion>)=>void;
};

export function MotionControls({minButtonHeight,profile,mode,motion,progress,tabs,trail,buttons,dots,update}:Props) {
  const keys:Key[] = ["collapseMs","expandMs"];
  if(mode==="shrink") {
    if(tabs) keys.push("compactTab");
  } else {
    if(tabs && (mode==="dock" || mode==="unified" || mode==="swap")) keys.push("compactTab");
    if(mode!=="single" && ((tabs && (mode==="dock" || mode==="unified" || mode==="swap")) || trail)) keys.push("gap");
    if((mode==="dots" || mode==="single") && tabs) keys.push("exitExtra");
    if(buttons) keys.push("buttonHeight");
    if(dots) keys.push("moreSize");
  }
  if(trail) keys.push("compactFab");
  function slider(key:Key) {
    const [title,min,limit,step,unit] = ranges[key];
    const label = mode==="swap" && key==="gap" ? "Зазор над футером" : title;
    const max = key==="buttonHeight" && mode==="dots" ? 64 : limit;
    return <label className="workspace__range-control" key={key}>
      {label}<span className="workspace__range-control-value">{motion[key]} {unit}</span>
      <input type="range" aria-label={label} aria-valuetext={motion[key]+" "+unit}
        min={key==="buttonHeight" ? minButtonHeight ?? min : min} max={max} step={step} value={motion[key]}
        onChange={event=>update({[key]:event.currentTarget.valueAsNumber})}/>
    </label>;
  }
  return <section className="motion-controls">
    <h2>Параметры анимации</h2>
    {profile}
    {keys.map(slider)}
    <label className="motion-lock">
      <input type="checkbox" checked={motion.locked} onChange={event=>update({
        locked:event.target.checked,progress:Math.round(progress*100),
      })}/>
      {motion.locked ? "Кадр зафиксирован" : "Зафиксировать кадр"}
    </label>
    {motion.locked && slider("progress")}
    <button className="motion-reset" onClick={()=>update(initialMotion[mode])}>Сбросить анимацию</button>
  </section>;
}
