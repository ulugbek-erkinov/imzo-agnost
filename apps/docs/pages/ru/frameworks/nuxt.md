---
title: "E-IMZO в Nuxt"
description: "Электронная подпись E-IMZO в Nuxt: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Nuxt

Фронтенд и бэкенд в одном приложении Nuxt 4. Серверные маршруты Nitro используют `createImzoHandlers` и `createFrontendProxy`, страница — composables Vue, плагин в `app/plugins/*.client.ts`.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/vue @imzokit/server
```

## 1. Client-плагин

<<< @/../../../examples/frontend/nuxt/app/plugins/imzokit.client.ts{ts} [app/plugins/imzokit.client.ts]

## 2. Серверная часть

<<< @/../../../examples/frontend/nuxt/server/utils/imzo.ts{ts} [server/utils/imzo.ts]

## 3. Эндпоинт входа

<<< @/../../../examples/frontend/nuxt/server/api/auth/login.post.ts{ts} [server/api/auth/login.post.ts]

## 4. Компонент

<<< @/../../../examples/frontend/nuxt/app/components/ImzoDemo.vue{vue} [app/components/ImzoDemo.vue]

## 5. Конфигурация

<<< @/../../../examples/frontend/nuxt/nuxt.config.ts{ts} [nuxt.config.ts]

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
