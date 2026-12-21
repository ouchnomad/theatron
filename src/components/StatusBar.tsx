import type { PlatformSystem } from "../screens/insetLayout";
import "./StatusBar.css";

export function StatusBar({ system }: { system: PlatformSystem }) {
  if (system === "android") {
    return (
      <div className="status-bar status-bar--android" aria-hidden>
        <span>12:30</span>
        <svg width="51" height="16" viewBox="0 0 51 16" fill="currentColor">
          <path d="M0 5Q8 -1 16 5L8 15Z M18 14L31 1V14Z" />
          <path d="M41 1h4v2h2v12h-8V3h2Z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="status-bar" aria-hidden>
      <span className="status-bar__time">9:41</span>
      <div className="status-bar__icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="0.5" fill="white" />
          <rect x="5" y="5" width="3" height="7" rx="0.5" fill="white" />
          <rect x="10" y="2" width="3" height="10" rx="0.5" fill="white" />
          <rect x="15" y="0" width="3" height="12" rx="0.5" fill="white" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden>
          <path
            d="M8 10.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM3.5 5.2a6.2 6.2 0 0 1 9 0"
            stroke="white"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M1 2.5a9.5 9.5 0 0 1 14 0"
            stroke="white"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none" aria-hidden>
          <rect
            x="0.5"
            y="0.5"
            width="22"
            height="12"
            rx="2.5"
            stroke="white"
            strokeOpacity="0.35"
          />
          <rect x="2" y="2" width="18" height="9" rx="1.5" fill="white" />
          <path
            d="M24 4.5v4a1.5 1.5 0 0 0 0-4Z"
            fill="white"
            fillOpacity="0.4"
          />
        </svg>
      </div>
    </div>
  );
}