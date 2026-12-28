import { assetUrl } from "../lib/assets";

// Original paths from the saved dashboard. Monochrome icons inherit the theme color.
const Scan = () => (
  <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 23C5 25.2091 6.79086 27 9 27H12V29H9C5.68629 29 3 26.3137 3 23V20H5V23Z" fill="currentColor"/>
    <path d="M29 23C29 26.3137 26.3137 29 23 29H20V27H23C25.2091 27 27 25.2091 27 23V20H29V23Z" fill="currentColor"/>
    <path d="M12 5H9C6.79086 5 5 6.79086 5 9V12H3V9C3 5.68629 5.68629 3 9 3H12V5Z" fill="currentColor"/>
    <path d="M23 3C26.3137 3 29 5.68629 29 9V12H27V9C27 6.79086 25.2091 5 23 5H20V3H23Z" fill="currentColor"/>
    <path d="M15 9V15H9V10C9 9.44772 9.44772 9 10 9H15ZM11 13H13V11H11V13Z" fill="currentColor"/>
    <path d="M10 23C9.48232 23 9.05621 22.6067 9.00488 22.1025L9 22V17H15V23H10ZM11 21H13V19H11V21Z" fill="currentColor"/>
    <path d="M19 13H21V11H19V13ZM23 15H17V9H22L22.1025 9.00488C22.6067 9.05621 23 9.48232 23 10V15Z" fill="currentColor"/>
    <path d="M23 17V23H21V19H17V17H23Z" fill="currentColor"/>
    <path d="M17 21H19V23H17V21Z" fill="currentColor"/>
  </svg>
);

export const Sbp = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none"><rect width="32" height="32" fill="none"/>
    <path d="M3 5.78476L5.69 10.5477V13.4513L3.00433 18.2046L3 5.78476Z" fill="#575EAA"/>
    <path d="M13.3253 8.81405L15.8444 7.28408L21 7.28032L13.3253 11.9396V8.81405Z" fill="#DC195B"/>
    <path d="M13.3112 5.75734L13.3253 12.0616L10.6299 10.4214V0.995995L13.3112 5.75734Z" fill="#FCB52E"/>
    <path d="M21 7.28033L15.8444 7.28409L13.3112 5.75734L10.6299 0.995995L21 7.28033Z" fill="#F47733"/>
    <path d="M13.3253 18.2314V15.172L10.6304 13.5625V22.996L13.3253 18.2314Z" fill="#60BB46"/>
    <path d="M15.8384 16.7149L5.69 10.5477L3 5.78476L20.9897 16.709L15.8384 16.7149Z" fill="#108ACB"/>
    <path d="M10.6304 22.996L13.3253 18.2314L15.8385 16.7149L20.9898 16.709L10.6304 22.996Z" fill="#118442"/>
    <path d="M3.00427 18.2046L10.6509 13.5625L8.07985 11.9998L5.68994 13.4513L3.00427 18.2046Z" fill="#9150A0"/>
  </svg>
);

export const Transfer = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" fill="none"/>
    <path d="M5.99996 10.5008L5.99987 8.50078L25.0272 8.5009L25.0273 10.5009L5.99996 10.5008Z" fill="currentColor"/>
    <path d="M21.122 15.7119L19.7177 14.2881L24.5761 9.49902L19.7177 4.71191L21.122 3.28809L27.4257 9.5L21.122 15.7119Z" fill="currentColor"/>
    <path d="M26.0004 23.4987L25.9996 21.4987L6.97416 21.4988L6.97407 23.4988L26.0004 23.4987Z" fill="currentColor"/>
    <path d="M10.8784 28.7119L12.2827 27.2881L7.42432 22.5L12.2827 17.7119L10.8784 16.2881L4.57568 22.5L10.8784 28.7119Z" fill="currentColor"/>
  </svg>
);

export const Money = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" focusable="false" fill="currentColor" width="40" height="32" viewBox="0 0 40 32">
    <path d="M31 23h-8v-2h8v2z"/>
    <path d="M32 3a5 5 0 015 5v16a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5h24zM5 24a3 3 0 003 3h24a3 3 0 003-3V13H5v11zM8 5a3 3 0 00-3 3v3h30V8a3 3 0 00-3-3H8z" fillRule="evenodd" clipRule="evenodd"/>
  </svg>
);

const Payments = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" focusable="false" fill="currentColor" width="40" height="32" viewBox="0 0 40 32">
    <path d="M27 3c7.18 0 13 5.82 13 13s-5.82 13-13 13c-6.844 0-12.453-5.288-12.963-12.001L8 17v-2l6.038-.001C14.55 8.287 20.158 3 27 3zm0 2c-5.738 0-10.447 4.393-10.953 9.999h12.12l-4.293-4.292 1.414-1.414L31.995 16l-6.707 6.707-1.414-1.415 4.293-4.293h-12.12C16.552 22.606 21.262 27 27 27c6.075 0 11-4.925 11-11S33.075 5 27 5z"/>
    <path d="M13 2.998c1.773 0 3.463.355 5.003.998a15.09 15.09 0 00-1.713 1.502 10.996 10.996 0 00-3.29-.5c-6.075 0-11 4.925-11 11s4.925 11 11 11c1.145 0 2.25-.175 3.287-.5A15.084 15.084 0 0018 28.001a12.96 12.96 0 01-5 .997c-7.18 0-13-5.82-13-13s5.82-13 13-13z"/>
  </svg>
);

const History = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" focusable="false" fill="currentColor" width="32" height="32" viewBox="0 0 32 32">
    <path d="M17 15h5v2h-7V8h2v7z"/>
    <path d="M16 3c7.18 0 13 5.82 13 13s-5.82 13-13 13S3 23.18 3 16 8.82 3 16 3zm0 2C9.925 5 5 9.925 5 16s4.925 11 11 11 11-4.925 11-11S22.075 5 16 5z"/>
  </svg>
);

const Open = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" focusable="false" fill="currentColor" width="40" height="32" viewBox="0 0 40 32">
    <path d="M38 16c0-6.075-4.925-11-11-11S16 9.925 16 16s4.925 11 11 11v2c-7.18 0-13-5.82-13-13S19.82 3 27 3s13 5.82 13 13-5.82 13-13 13v-2c6.075 0 11-4.925 11-11z"/>
    <path d="M13 3c1.772 0 3.462.355 5.001.997-.609.457-1.18.96-1.712 1.503A10.996 10.996 0 0013 5C6.925 5 2 9.925 2 16s4.925 11 11 11c1.146 0 2.25-.176 3.29-.501A15.084 15.084 0 0018 28.002 12.96 12.96 0 0113 29C5.82 29 0 23.18 0 16S5.82 3 13 3zm14.944 7a4.056 4.056 0 010 8.111h-2.087V19H29v2h-3.143v1.5h-2V21H22v-2h1.857v-.889H22v-2h1.857V10h4.087zm-2.087 6.111h2.087a2.056 2.056 0 000-4.111h-2.087v4.111z"/>
    <path d="M12.078 14.448l.001-.003C12.026 14.956 12 15.475 12 16c0 1.977.383 3.864 1.078 5.593v.907h-2v-1.56h-3v-2h3v-.93h-3v-2h2.585L7.246 10H9.55l2.528 4.448z"/>
  </svg>
);

export function DashboardActions() {
  return (
    <>
      <div className="shortcuts">
        <span><Scan /></span>
        <span><Sbp /></span>
        <span><Transfer /></span>
        <span><img src={assetUrl("d2e2fcc8de0a8864.png")} alt="Международные переводы" /></span>
        <span><img src={assetUrl("duck-avatar.svg")} alt="" />Себе</span>
      </div>
      <div className="quick-links">
        <span><Money />Деньги</span>
        <span><Payments />Платежи</span>
        <span><History />История</span>
        <span><Open />Открыть</span>
      </div>
    </>
  );
}
