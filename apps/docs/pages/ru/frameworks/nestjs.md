---
title: "E-IMZO в NestJS"
description: "Проверка подписи E-IMZO на бэкенде NestJS: вход по challenge, ID-карта, проверка документа и прокси e-imzo-server. Полный рабочий пример."
---

# E-IMZO в NestJS

`createImzoHandlers` даёт готовую логику эндпоинтов (вход, мобильный вход, проверка документа, health) с ответами 200/400/401/503, а прокси `/frontend/*` пропускает только разрешённые маршруты. Во фреймворке остаётся только подключить маршруты.

::: tip
Этот код проходит один и тот же контрактный тест в каждом pull request (`examples/e2e`).
:::

## Установка

```sh
npm i @imzokit/server
```

## Эндпоинты

| | |
| --- | --- |
| `GET/POST /frontend/*` | прокси к e-imzo-server (только разрешённые) |
| `POST /api/auth/login` | PKCS#7 → `{ user }` |
| `POST /api/auth/mobile` | `{ documentId }` → `{ user }` |
| `POST /api/documents/verify` | `{ document, pkcs7 }` → `{ pkcs7, signers }` |
| `GET /api/health` | `{ ok }` |

## Код

::: code-group
<<< @/../../../examples/backend/nestjs/src/imzo.config.ts{ts} [src/imzo.config.ts]
<<< @/../../../examples/backend/nestjs/src/imzo.module.ts{ts} [src/imzo.module.ts]
<<< @/../../../examples/backend/nestjs/src/imzo.controller.ts{ts} [src/imzo.controller.ts]
<<< @/../../../examples/backend/nestjs/src/main.ts{ts} [src/main.ts]
:::

## Демо-режим (без E-IMZO)

```sh
npx imzokit mock-server     # фиктивный e-imzo-server на 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Полный пример

[`examples/backend/nestjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/nestjs) · Установка e-imzo-server: [e-imzo-server](/ru/guides/e-imzo-server)
