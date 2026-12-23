import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { preview } from "../lib/scenario";

export function Share({ link }: { link: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const source = new URL(link);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(source.hostname);
  const lanHost = local && import.meta.env.VITE_PREVIEW_HOST;
  const published = local && !lanHost;
  const url = published ? new URL("https://ouchnomad.github.io/theatron/") : source;
  if (published) {
    url.search = source.search;
    url.hash = source.hash;
  } else if (lanHost) {
    url.hostname = lanHost;
  }
  return <>
    <button className="preview-action" onClick={() => { setCopied(false); dialog.current?.showModal(); }}>
      {preview ? "Поделиться превью" : "Открыть на устройстве"}
    </button>
    <dialog ref={dialog} className="share-card" aria-label="Открыть на устройстве">
      <button className="share-close" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
      <strong>Открыть на устройстве</strong>
      {url.href.length < 2800 ? <QRCodeSVG value={url.href} size={280} level="L" marginSize={4}/> :
        <p>Сценарий слишком большой для QR-кода. Скопируйте ссылку.</p>}
      {published && <p>На телефоне откроется опубликованная версия с текущими настройками.</p>}
      {lanHost && <p>Подключите телефон к той же сети Wi-Fi, что и компьютер.</p>}
      <p>Для настроек удерживайте два пальца на экране.</p>
      <input aria-label="Ссылка на превью" readOnly value={url.href} onFocus={e => e.target.select()} />
      <button className="preview-action" onClick={async () => {
        try { await navigator.clipboard.writeText(url.href); setCopied(true); }
        catch { dialog.current?.querySelector("input")?.select(); setCopied(document.execCommand("copy")); }
      }}>{copied ? "Скопировано" : "Скопировать ссылку"}</button>
      <a href={url.href} target="_blank" rel="noopener">Открыть в новой вкладке ↗</a>
    </dialog>
  </>;
}

export function useViewer() {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(preview);
  const [bottom, setBottom] = useState(0);
  useEffect(() => {
    if (!preview) return;
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)";
    document.body.append(probe);
    const observer = new ResizeObserver(() => setBottom(probe.offsetHeight));
    observer.observe(probe);
    const hide = setTimeout(() => setHint(false), 5000);
    let timer: number;
    const cancel = () => clearTimeout(timer);
    let points: Touch[] = [];
    function move(e: TouchEvent) {
      if (points.some((point, i) => {
        const touch = e.touches[i];
        return !touch || Math.hypot(touch.clientX - point.clientX, touch.clientY - point.clientY) > 12;
      })) cancel();
    }
    function start(e: TouchEvent) {
      points = Array.from(e.touches);
      cancel();
      if (e.touches.length === 2) timer = window.setTimeout(() => setOpen(true), 700);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setOpen(v => !v);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    const stops = ["touchend","touchcancel"];
    stops.forEach(type => window.addEventListener(type, cancel));
    return () => {
      cancel(); clearTimeout(hide); observer.disconnect(); probe.remove();
      window.removeEventListener("keydown", key);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      stops.forEach(type => window.removeEventListener(type, cancel));
    };
  }, []);
  return { open, setOpen, hint, bottom };
}
