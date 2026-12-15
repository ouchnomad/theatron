# Theatron — SuperApp Sandbox

Песочница супер-приложения: React + TypeScript + Vite + Tailwind CSS, сборка UI на компонентах
`@alfalab/core-components` и иконках `@alfalab/icons-*`.

В интерфейсе слева — панель управления, справа — макет мобильного экрана. Переключателями можно
показать/скрыть браузерный обвес (Safari / Chrome), таб-бар (TabBarIsland) с концептом
сжатия при скролле и sticky-футер с настраиваемыми наполнением и фоном.

## Демо

Песочница задеплоена на GitHub Pages: **https://ouchnomad.github.io/theatron/**

Деплой обновляется автоматически при каждом push в `main`
(workflow `.github/workflows/deploy-pages.yml`).

## Требования

- Node.js 20+ (проверено на `v20.11.1`)
- npm 10+

## Быстрый старт

```bash
npm ci          # установка зависимостей строго по package-lock.json
npm run dev     # запуск dev-сервера на http://localhost:5173
```

`npm run dev` освобождает порт 5173, если он был занят, и поднимает Vite с `--host`,
поэтому страницу можно открыть и с телефона в той же Wi‑Fi сети (`http://<IP>:5173`).

## Скрипты

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Dev-сервер Vite (порт 5173, доступен в локальной сети) |
| `npm run build` | Проверка типов (`tsc -b`) и production-сборка в `dist/` |
| `npm run preview` | Локальный предпросмотр собранной версии |
| `npm run figma:import` | Генерация `src/screens/SuperAppScreen.tsx` из дампа Figma |
| `npm run figma:patch` | Пост-обработка сгенерированного экрана (топбар, удаление SafariBar) |

## Структура проекта

```
index.html               точка входа
src/
  main.tsx               бутстрап React
  App.tsx                рабочее пространство: панель управления + превью
  screens/
    MobileScreen.tsx     сборка мобильного экрана из частей
    SuperAppScreen.tsx   большой экран, сгенерированный из Figma (не править вручную)
  components/            MobileFrame, таб-бар, sticky-футер, браузерный обвес и др.
  components/concepts/   карточки-концепты (кошелёк, транспорт, услуги)
  hooks/                 логика скролла и сжатия таб-бара
  styles/                базовые стили, дизайн-система Альфа, шрифты
public/
  figma-assets/          ассеты, выгруженные из Figma
  reference/             макеты-референсы (скриншоты)
scripts/                 dev-сервер и инструменты импорта из Figma
.figma/latest-dump.txt   исходный дамп Figma для figma:import
```

## Важно про генерацию из Figma

`src/screens/SuperAppScreen.tsx` — сгенерированный файл (в нём `// @ts-nocheck`).
Ручные правки в нём будут перезаписаны при следующем `npm run figma:import`.
Изменения, которые нужно сохранять, выносите в отдельные компоненты или в `figma:patch`.

## Ассеты Figma

Скрипт `figma:import` читает `.figma/latest-dump.txt`, скачивает недостающие ассеты в
`public/figma-assets/` и переписывает импорты на локальный префикс `/figma-assets`.
Для запуска нужен доступ в интернет (скачивание ассетов происходит при генерации).

## Git

В репозиторий не попадают `node_modules`, `dist`, `.DS_Store` и `*.local` (см. `.gitignore`).
После клонирования используйте `npm ci`, чтобы версии зависимостей совпали у всей команды.
