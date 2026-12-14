import "./concept-cards.css";

export function WalletCard() {
  return (
    <article className="concept-card">
      <div className="concept-card__top">
        <div>
          <p className="concept-card__label">Баланс кошелька</p>
          <p className="concept-card__value">1 490,50 ₽</p>
        </div>
        <div className="concept-card__illus concept-card__illus--wallet" aria-hidden />
      </div>
      <button type="button" className="concept-card__action">
        Пополнить кошелёк
      </button>
    </article>
  );
}