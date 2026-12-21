import { MiniAppHeader, type HeaderKind } from "../components/MiniAppHeader";
import "./DummyScreen.css";

const ITEM_COUNT = 16;
const ITEM_NUMBERS = Array.from({ length: ITEM_COUNT }, (_, index) => index + 1);

export function DummyScreen({ headerKind }: { headerKind: HeaderKind }) {
  return (
    <div className="dummy-screen" data-name="📱 SuperApp">
      <div className="dummy-screen__sheet" data-name="Sheet">
        <MiniAppHeader kind={headerKind} />
        <div
          className="dummy-screen__body"
          data-name="Body"
          role="region"
          aria-label="Прокручиваемый контент шторки"
          tabIndex={0}
        >
          <ol className="dummy-screen__list" data-name="Content" role="list">
            {ITEM_NUMBERS.map((number) => (
              <li className="dummy-screen__item" key={number}>
                <b>{String(number).padStart(2, "0")}</b>
                <span>{number === ITEM_COUNT ? "Последний элемент" : "Элемент списка"}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
