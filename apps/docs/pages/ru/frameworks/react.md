---
title: "E-IMZO в React"
description: "Электронная подпись E-IMZO в React: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в React

Хуки для React 19. `ImzoProvider` создаёт хранилище и находит E-IMZO; `useLogin`, `useKeys`, `useSign` и `useMobileSign` возвращают `pending`, `error` и `result` и перерисовывают компонент при изменениях.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/react
```

## 1. Provider

<<< @/../../../examples/frontend/react/src/main.tsx{tsx} [main.tsx]

## 2. Состояние и ключи: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx]

## 3. Вход: `useLogin`

<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [App.tsx · LoginSection]

## 4. Подпись: `useSign`

<<< @/../../../examples/frontend/react/src/App.tsx#sign{tsx} [App.tsx · SignSection]

## 5. QR-код и deeplink: `prompt`

<<< @/../../../examples/frontend/react/src/MobilePrompt.tsx{tsx} [MobilePrompt.tsx]

## API

| | |
| --- | --- |
| `<ImzoProvider options store>` | Создаёт (или принимает) хранилище, подключается при mount, выгружает ключи при unmount |
| `useImzo()` | `ImzoSnapshot`: `status`, `channel`, `desktop`, `version`, `keys`, `error` |
| `useKeys()` | `{ keys, loading, refresh }`, загружаются один раз, когда E-IMZO готов |
| `useLogin<U>(endpoints?)` | `{ run(key | "mobile"), pending, error, result: U, prompt, event, reset }` |
| `useSign()` | `{ run(key, data, options?), pending, error, result, reset }` |
| `useMobileSign()` | `{ run({ auth: true } | { sign: data }), prompt, event, … }` |
| `useImzoStore()` | Сам `ImzoStore` для кода вне хуков |

Справочник для всех фреймворков: [Хуки и composables](/ru/reference/composables).

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
