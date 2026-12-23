import { useRef, useState } from "react";
import { MiniAppHeader } from "../components/MiniAppHeader";
import { useSuperAppScrollLayout } from "../hooks/useSuperAppScrollLayout";
import { Dashboard } from "./Dashboard";
import { art } from "./ExampleScreens";
import "./MobileTransition.css";

const plan = [
  ["unlimitedI-internet-for-flagman", "Безлимитный интернет", "На высокой скорости"],
  ["unlimited-calls-for-flagman", "Безлимитные звонки", "На все номера по России"],
  ["free-sms-for-flagman", "100 СМС в тарифе", "На любые номера по России"],
  ["internet-tethering", "Раздача интернета", "До 50 ГБ"],
];

const benefits = [
  ["esim-stay-safe", "Оставайтесь в безопасности", "Блокируем спам и мошенников"],
  ["esim-manage-honestly", "Решайте сами, за что платить", "Никаких скрытых услуг и переплат"],
  ["esim-stay-connected", "Будьте на связи везде", "Работаем на вышках билайн"],
  ["esim-travel-freely", "Путешествуйте без границ", "Роуминг работает в 206 странах"],
];

export function MobileTransition({ colors }: { colors: { header: string; body: string } }) {
  const [open, setOpen] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  useSuperAppScrollLayout(overlay);

  function showMobile(show: boolean) {
    if (show) overlay.current?.querySelector('[data-name="Body"]')?.scrollTo(0, 0);
    setOpen(show);
    requestAnimationFrame(() => {
      const target = show ? overlay.current : main.current;
      target?.querySelector<HTMLButtonElement>(show ? ".mini-header__action" : ".open-mobile")?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="mobile-transition" data-open={open}>
      <div className="transition-main" ref={main} inert={open}>
        <Dashboard onMobile={() => showMobile(true)} />
      </div>
      <div className="transition-overlay" ref={overlay} inert={!open}
        data-header-color={colors.header} data-body-color={colors.body}
        onKeyDown={event => { if (event.key === "Escape") showMobile(false); }}>
        <div className="example" data-name="📱 SuperApp">
          <div data-name="Sheet" role="dialog" aria-label="Мобайл">
            <MiniAppHeader kind="home" title="Мобайл" onClose={() => showMobile(false)} />
            <div data-name="Body">
              <div className="mobile-offer">
                <img alt="" src={art("mvno-landing-image-flagman")} />
                <h2>Перенесите номер<br />и получите 3000 ₽</h2>
                <p>Пользуйтесь безлимитным интернетом и звоните на любые номера за 390 ₽ в месяц</p>
                <h3>Всё для полной свободы — в одном тарифе</h3>
                {plan.map(([image, title, caption]) => (
                  <div key={image}><img alt="" src={art(image)} /><p>{title}<small>{caption}</small></p></div>
                ))}
                <section>Перенести свой номер<small>Стоимость за тариф — 390 ₽ постоянно</small></section>
                <strong>Другие тарифы</strong>
                <h3>Открывайте больше возможностей</h3>
                {benefits.map(([image, title, caption]) => (
                  <div key={image}><img alt="" src={art(image)} /><p>{title}<small>{caption}</small></p></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
