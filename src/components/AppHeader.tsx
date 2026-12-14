import type { ReactNode } from "react";
import "./AppHeader.css";

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__avatar" role="img" aria-label="Профиль" />
      <button type="button" className="app-header__benefit">
        <HeartIcon />
        <span>Выгода</span>
      </button>
      <div className="app-header__actions">
        <IconButton label="Чат">
          <ChatIcon />
        </IconButton>
        <IconButton label="Поиск">
          <SparkleSearchIcon />
        </IconButton>
      </div>
    </header>
  );
}

function IconButton({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className="app-header__icon-btn" aria-label={label}>
      {children}
    </button>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 17.5s-6.5-4.2-6.5-9a3.75 3.75 0 0 1 6.5-2.55A3.75 3.75 0 0 1 16.5 8.5c0 4.8-6.5 9-6.5 9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M4 5.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-4 3.5V7.5a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkleSearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M14.5 14.5L18 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"
        fill="currentColor"
      />
    </svg>
  );
}