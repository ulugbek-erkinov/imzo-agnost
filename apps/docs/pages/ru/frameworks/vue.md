---
title: "E-IMZO в Vue"
description: "Электронная подпись E-IMZO в Vue: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Vue

Composables для Vue 3. `createImzoPlugin` передаёт хранилище приложению; `useLogin`, `useKeys`, `useSign` и `useMobileSign` возвращают `ComputedRef`, которые можно использовать прямо в шаблоне.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/vue
```

## 1. Плагин

<<< @/../../../examples/frontend/vue/src/main.ts{ts} [main.ts]

## 2. Состояние и ключи: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/vue/src/App.vue{vue} [App.vue]

## 3. Вход: `useLogin`

<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [LoginSection.vue]

## 4. Подпись: `useSign`

<<< @/../../../examples/frontend/vue/src/SignSection.vue{vue} [SignSection.vue]

## 5. QR-код и deeplink

<<< @/../../../examples/frontend/vue/src/MobilePrompt.vue{vue} [MobilePrompt.vue]

## API

| | |
| --- | --- |
| `createImzoPlugin(options | store)` | `app.use(...)`: хранилище, подключение, очистка при unmount |
| `useImzo()` | `{ state: ShallowRef<ImzoSnapshot>, store }` |
| `useKeys()` | `{ keys, loading }` как `ComputedRef`, и `refresh()` |
| `useLogin<U>(endpoints?)` | `{ run, pending, error, result, prompt, event, reset }` как refs |
| `useSign()` / `useMobileSign()` | Та же форма; `run(key, data)` / `run(intent)` |

Справочник для всех фреймворков: [Хуки и composables](/ru/reference/composables).

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
