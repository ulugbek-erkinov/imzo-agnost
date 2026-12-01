---
title: "E-IMZO в Next.js"
description: "Электронная подпись E-IMZO в Next.js: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Next.js

Фронтенд и бэкенд в одном приложении (App Router). Route handlers используют `createImzoHandlers` и `createFrontendProxy`, страница — client-компонент с хуками React.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/react @imzokit/server
```

## 1. Серверная часть

<<< @/../../../examples/frontend/nextjs/lib/imzo.ts{ts} [lib/imzo.ts]

## 2. Прокси /frontend

```ts [app/frontend/[...path]/route.ts]
export { frontendRoute as GET, frontendRoute as POST } from '@/lib/imzo';
```

## 3. Эндпоинт входа

<<< @/../../../examples/frontend/nextjs/app/api/auth/login/route.ts{ts} [app/api/auth/login/route.ts]

## 4. Client-компонент

<<< @/../../../examples/frontend/nextjs/app/demo.tsx{tsx} [app/demo.tsx]

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
