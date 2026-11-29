---
title: "E-IMZO в Vanilla JS / TypeScript"
description: "Электронная подпись E-IMZO в Vanilla JS / TypeScript: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Vanilla JS / TypeScript

Без фреймворка: `createImzo` — хранилище, `createLogin` — вход, `autoLoadKeys` — ключи. Всё работает через `subscribe`/`getSnapshot`.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/core
```

## Страница

<<< @/../../../examples/frontend/vanilla/index.html{html} [index.html]

## Код

<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [main.ts]

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
