import "./concept-cards.css";

export function TransportPassCard() {
  return (
    <article className="concept-card">
      <div className="concept-card__top">
        <div>
          <p className="concept-card__label">Проездные по Москве</p>
          <p className="concept-card__sub">У вас пока нет проездных</p>
        </div>
        <div
          className="concept-card__illus concept-card__illus--transport"
          aria-hidden
        />
      </div>
      <button type="button" className="concept-card__action">
        Купить проездной
      </button>
    </article>
  );
}