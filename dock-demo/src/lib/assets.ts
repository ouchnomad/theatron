/**
 * Базовый префикс для статических ассетов из public/.
 *
 * Vite подставляет import.meta.env.BASE_URL из vite.config.ts (base).
 * Нужно, чтобы проект работал и на localhost, и на GitHub Pages в подпапке /theatron/.
 */
export const ASSET_PREFIX = `${import.meta.env.BASE_URL}figma-assets`;

export const assetUrl = (file: string) => `${ASSET_PREFIX}/${file}`;
