import { ASSET_PREFIX } from "../lib/assets";

const ASSETS = ASSET_PREFIX;

/** Аватар пользователя (из макета SuperApp) */
const IMG_AVATAR = `${ASSETS}/6b78a400cfeae791.png`;
export function HostUiTopbar() {
  return (
    <div
      className="host-ui-topbar"
      data-node-id="I34424:159085;1:1578"
      data-name="HostUI: Topbar"
    >
      <div className="host-ui-topbar__left" data-name="LeftAddon">
        <div className="host-ui-topbar__user" data-name="UserButton">
          <img
            className="host-ui-topbar__avatar"
            src={IMG_AVATAR}
            alt=""
            draggable={false}
          />
        </div>
      </div>

      <div className="host-ui-topbar__right" data-name="RightAddon">
        <button
          type="button"
          className="host-ui-topbar__benefit"
          data-name="BenefitButton"
        >
          <BenefitHeartIcon />
          <span className="host-ui-topbar__benefit-text">Выгода</span>
        </button>

        <button
          type="button"
          className="host-ui-topbar__icon-btn"
          aria-label="Чат"
          data-name="ChatButton"
        >
          <ChatIcon />
        </button>

        <button
          type="button"
          className="host-ui-topbar__icon-btn"
          aria-label="Поиск"
          data-name="SearchButton"
        >
          <SearchSparkleIcon />
        </button>
      </div>
    </div>
  );
}

function BenefitHeartIcon() {
  return (
    <svg
      className="host-ui-topbar__benefit-icon"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
    >
      <path
        d="M14 23.5s-7.5-4.9-7.5-9.8c0-2.7 2.2-4.5 4.8-4.5 1.6 0 3.1.9 3.9 2.2.8-1.3 2.3-2.2 3.9-2.2 2.6 0 4.8 1.8 4.8 4.5 0 4.9-7.5 9.8-7.5 9.8Z"
        fill="url(#benefitHeart)"
      />
      <defs>
        <linearGradient id="benefitHeart" x1="8" y1="8" x2="20" y2="22">
          <stop stopColor="#b8f0ff" />
          <stop offset="1" stopColor="#7aa8ff" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.75 5.5h10.5a2.5 2.5 0 0 1 2.5 2.5v5.25a2.5 2.5 0 0 1-2.5 2.5H9.5l-3.25 2.6V8a2.5 2.5 0 0 1 2.5-2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchSparkleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="10.5" cy="10.5" r="5.25" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M15.2 15.2 19 19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M17.1 6.9h1.4M17.8 8.6V7.2M19.5 8.3h-1.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}