import "./BrowserChrome.css";

export function BrowserChromeChrome({ top, android }: { top: boolean; android: boolean }) {
  const address = (
    <div className="browser-chrome__chrome-omnibox" role="search">
      <span className="browser-chrome__chrome-url">alfabank.ru</span>
      <button
        type="button"
        className="browser-chrome__chrome-share"
        aria-label="Поделиться"
      >
        <ShareIcon />
      </button>
    </div>
  );
  const toolbar = (
    <div className="browser-chrome__chrome-toolbar">
      <button type="button" className="browser-chrome__chrome-tool" aria-label="Назад">
        <BackIcon />
      </button>
      <button
        type="button"
        className="browser-chrome__chrome-tool"
        aria-label="Вперёд"
        disabled
      >
        <ForwardIcon />
      </button>
      <button
        type="button"
        className="browser-chrome__chrome-tool browser-chrome__chrome-tool--new"
        aria-label="Новая вкладка"
      >
        <span className="browser-chrome__chrome-plus" aria-hidden>
          <PlusIcon />
        </span>
      </button>
      <button type="button" className="browser-chrome__chrome-tool" aria-label="Вкладки">
        <span className="browser-chrome__chrome-tabs">2</span>
      </button>
      <button type="button" className="browser-chrome__chrome-tool" aria-label="Меню">
        <MoreIcon />
      </button>
    </div>
  );

  if (android) {
    return (
      <div className={`browser-chrome browser-chrome--chrome browser-chrome--android${top ? " browser-chrome--top" : ""}`}>
        {address}
        <span className="browser-chrome__chrome-tabs">2</span>
        <span className="android-menu" aria-label="Меню">⋮</span>
      </div>
    );
  }

  return (
    <>
      {top && <div className="browser-chrome browser-chrome--chrome browser-chrome--top">{address}</div>}
      <div className="browser-chrome browser-chrome--chrome" data-name="BrowserChromeChrome">
        <div className="browser-chrome__chrome-panel">
          {!top && address}
          {toolbar}
        </div>
      </div>
    </>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 2.5v8M6.2 5.2 9 2.5l2.8 2.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 9.5v4.2A1.3 1.3 0 0 0 5.3 15h7.4a1.3 1.3 0 0 0 1.3-1.3V9.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M12.2 4.5 6.8 10l5.4 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ForwardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M7.8 4.5 13.2 10l-5.4 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 3.5v11M3.5 9h11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="4.5" cy="10" r="1.4" fill="currentColor" />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
      <circle cx="15.5" cy="10" r="1.4" fill="currentColor" />
    </svg>
  );
}
