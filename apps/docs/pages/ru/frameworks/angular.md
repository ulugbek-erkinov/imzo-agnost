---
title: "E-IMZO в Angular"
description: "Электронная подпись E-IMZO в Angular: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Angular

Signals для Angular: standalone-компоненты, без zone.js. `provideImzo` предоставляет хранилище; `injectLogin`, `injectKeys`, `injectSign` и `injectMobileSign` вызываются в инициализаторах полей и возвращают `Signal`.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/angular
```

## 1. Provider

<<< @/../../../examples/frontend/angular/src/main.ts{ts} [main.ts]

## 2. Состояние и ключи: `injectImzo`, `injectKeys`

<<< @/../../../examples/frontend/angular/src/app/app.ts{ts} [app.ts]

## 3. Вход: `injectLogin`

<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [login-section.ts]

## 4. Подпись: `injectSign`

<<< @/../../../examples/frontend/angular/src/app/sign-section.ts{ts} [sign-section.ts]

## API

| | |
| --- | --- |
| `provideImzo(options)` | Для providers в `bootstrapApplication` |
| `injectImzo()` | `{ state: Signal<ImzoSnapshot>, store }` |
| `injectKeys()` | `{ keys: Signal, loading: Signal, refresh() }` |
| `injectLogin<U>(endpoints?)` | `{ run, pending(), error(), result(), prompt(), event(), reset }` |
| `injectSign()` / `injectMobileSign()` | Та же форма |

Справочник для всех фреймворков: [Хуки и composables](/ru/reference/composables).

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
