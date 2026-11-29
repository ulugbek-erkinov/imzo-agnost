---
title: "E-IMZO в Python · FastAPI"
description: "Проверка подписи E-IMZO на бэкенде Python · FastAPI: вход по challenge, ID-карта, проверка документа и прокси e-imzo-server. Полный рабочий пример."
---

# E-IMZO в Python · FastAPI

Один небольшой файл содержит клиент e-imzo-server и логику эндпоинтов. Он соблюдает три правила: передаёт `Host` и `X-Real-IP`, отправляет тело в Base64 или form-urlencoded (не JSON), а при сетевой ошибке возвращает 503, а не «неверную подпись».

::: tip
Этот код проходит один и тот же контрактный тест в каждом pull request (`examples/e2e`).
:::

## Установка

```sh
pip install fastapi uvicorn httpx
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
<<< @/../../../examples/backend/fastapi/eimzo.py{py} [eimzo.py]
<<< @/../../../examples/backend/fastapi/main.py{py} [main.py]
:::

## Демо-режим (без E-IMZO)

```sh
npx imzokit mock-server     # фиктивный e-imzo-server на 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Полный пример

[`examples/backend/fastapi`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastapi) · Установка e-imzo-server: [e-imzo-server](/ru/guides/e-imzo-server)
