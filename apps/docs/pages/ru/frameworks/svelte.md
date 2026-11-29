---
title: "E-IMZO в Svelte"
description: "Электронная подпись E-IMZO в Svelte: вход по ключу или ID-карте (QR), подпись документов и проверка на бэкенде. Полный рабочий пример."
---

# E-IMZO в Svelte

Stores для Svelte 4/5 и SvelteKit. Создайте их в одном модуле и читайте через `$` в любом компоненте: `$imzo`, `$keys`, `$login.pending`, `$prompt`.

::: tip
Код на этой странице взят из `examples/` и проверяется в настоящем браузере в каждом pull request.
:::

## Установка

```sh
npm i @imzokit/svelte
```

## 1. Stores

<<< @/../../../examples/frontend/svelte/src/imzo.ts{ts} [imzo.ts]

## 2. Компонент

<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [App.svelte]

## API

| | |
| --- | --- |
| `imzoStore(options | store)` | `$imzo` (ImzoSnapshot) и `.store` |
| `keysStore(store)` | `$keys` и `.refresh()` |
| `loginStore<U>(store, endpoints?)` | `$login` (`pending`, `error`, `result`), `.run()`, `.prompt`, `.event` |
| `signStore(store)` / `mobileSignStore(store)` | Та же форма |

Справочник для всех фреймворков: [Хуки и composables](/ru/reference/composables).

## Демо-режим (без E-IMZO)

Откройте пример с `?mock` — подпись будет сделана фиктивным ключом, а бэкенд подключите к `npx imzokit mock-server`. Так можно пройти весь сценарий без E-IMZO, VPN и API-ключа.

## Полный пример

[`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) · Подойдёт любой бэкенд: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) и другие — все следуют одному [API-контракту](/en/examples/contract).
