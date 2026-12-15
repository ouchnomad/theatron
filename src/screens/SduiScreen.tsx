import { ArrowCircle36024Icon } from "@alfalab/icons-glyph-26/ArrowCircle36024Icon";
import { ChevronLeftLine24Icon } from "@alfalab/icons-glyph-26/ChevronLeftLine24Icon";
import { ChevronRightLine24Icon } from "@alfalab/icons-glyph-26/ChevronRightLine24Icon";
import { GiftBoxPercentLine24Icon } from "@alfalab/icons-glyph-26/GiftBoxPercentLine24Icon";
import { LayoutBentoVerticalLine24Icon } from "@alfalab/icons-glyph-26/LayoutBentoVerticalLine24Icon";
import { PercentCircleLine24Icon } from "@alfalab/icons-glyph-26/PercentCircleLine24Icon";
import basicGift from "./assets/sdui-basic-gift.png";
import "./SduiScreen.css";

const PRIVILEGES = [
  {
    title: "3 категории кэшбэка",
    description: "На выбор каждый месяц",
    Icon: LayoutBentoVerticalLine24Icon,
  },
  {
    title: "5 000 ₽ в категориях",
    description: "Лимит кэшбэка в месяц",
    Icon: PercentCircleLine24Icon,
  },
  {
    title: "Прокрутка барабана",
    description: "Шанс выиграть кэшбэк 100%",
    Icon: ArrowCircle36024Icon,
  },
  {
    title: "+1 популярная категория кэшбэка",
    description: "Доступно на уровне выше",
    Icon: GiftBoxPercentLine24Icon,
    upgrade: true,
  },
];

export function SduiScreen() {
  return (
    <div className="sdui-screen" data-name="📱 SuperApp">
      <div className="sdui-screen__sheet" data-name="Sheet">
        <div className="sdui-screen__navbar" data-name="Navbar" aria-hidden="true">
          <div className="sdui-screen__grabber" />
          <span className="sdui-screen__back">
            <ChevronLeftLine24Icon />
          </span>
        </div>

        <div className="sdui-screen__body" data-name="Body">
          <div className="sdui-screen__content">
            <div className="sdui-screen__plan">
              <div>
                <h2>Базовый</h2>
                <p>У вас 6 привилегий</p>
                <p>Бесплатно</p>
              </div>
              <img src={basicGift} alt="" width={70} height={70} />
            </div>

            <section className="sdui-screen__section">
              <h3>Топ-привилегии</h3>
              <ul className="sdui-screen__privileges">
                {PRIVILEGES.map(({ title, description, Icon, upgrade }) => (
                  <li className="sdui-screen__row" key={title}>
                    <span className="sdui-screen__icon" aria-hidden="true"><Icon /></span>
                    <div className="sdui-screen__row-text">
                      <p>{title}</p>
                      <p className={upgrade ? "sdui-screen__upgrade" : "sdui-screen__description"}>
                        {description}
                      </p>
                    </div>
                    <ChevronRightLine24Icon className="sdui-screen__chevron" aria-hidden="true" />
                  </li>
                ))}
              </ul>
              <button className="sdui-screen__button" type="button" disabled>
                Другие привилегии
              </button>
            </section>

            <section className="sdui-screen__section">
              <h3>Управление</h3>
              <div className="sdui-screen__row sdui-screen__management">
                <span className="sdui-screen__icon" aria-hidden="true"><LayoutBentoVerticalLine24Icon /></span>
                <p className="sdui-screen__row-text">Посмотреть другие уровни</p>
                <ChevronRightLine24Icon className="sdui-screen__chevron" aria-hidden="true" />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
