---
title: "Быстрый старт"
description: "Вход и подпись документа через E-IMZO за 5 минут: фронтенд (React, Vue, Angular, Svelte или JS) и бэкенд (Node, Python, PHP, Go, Java). Демо-режим без E-IMZO."
---

# Быстрый старт

Нужны две части. Фронтенд подписывает через E-IMZO на компьютере пользователя (или ID-карту на телефоне), бэкенд проверяет подпись через e-imzo-server. Браузер никогда не обращается к e-imzo-server напрямую.

## 1. Установка

::: code-group

```sh [npm]
npm i @imzokit/core        # browser (React: @imzokit/react, Vue: @imzokit/vue, …)
npm i @imzokit/server      # backend
```

```sh [pnpm]
pnpm add @imzokit/core
pnpm add @imzokit/server
```

:::

## 2. Фронтенд: вход одним вызовом

`createLogin` (`useLogin` в React) получает challenge, подписывает его и отправляет на бэкенд:

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [React]
<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [JavaScript]
:::

## 3. Бэкенд: готовые эндпоинты

`createImzoHandlers` даёт готовую логику входа, мобильного входа, проверки документа и health:

<<< @/../../../examples/backend/express/src/server.ts{ts} [server.ts]

## 4. Запуск без E-IMZO

Фиктивный e-imzo-server и `?mock` во фронтенде позволяют попробовать всё прямо сейчас:

```sh
npx imzokit mock-server                                  # 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 node server.ts     # :3000
# → http://localhost:5173/?mock
```

## Дальше

Выберите фреймворк: [React](/ru/frameworks/react) · [Vue](/ru/frameworks/vue) · [Angular](/ru/frameworks/angular) · [Svelte](/ru/frameworks/svelte) · [Python](/ru/frameworks/fastapi) · [PHP](/ru/frameworks/laravel) · [Go](/ru/frameworks/go) · [Java](/ru/frameworks/spring-boot). Реальный сервер: [e-imzo-server](/ru/guides/e-imzo-server).
