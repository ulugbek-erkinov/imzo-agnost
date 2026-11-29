---
title: "API-контракт"
description: "HTTP-контракт, которому следуют все бэкенды примеров ImzoKit: прокси /frontend, /api/auth/login, /api/auth/mobile, /api/documents/verify, /api/health."
---

# API-контракт

Каждый бэкенд предоставляет эти пять вещей. Браузер никогда не обращается к e-imzo-server напрямую.

| Route | Body | 200 | Errors |
| --- | --- | --- | --- |
| `GET/POST /frontend/*` | — | e-imzo-server, `Cache-Control: no-store` | 404 |
| `POST /api/auth/login` | PKCS#7 (text) | `{ user }` | 400 · 401 · 503 |
| `POST /api/auth/mobile` | `{ documentId }` | `{ user }` | 400 · 401 · 503 |
| `POST /api/documents/verify` | `{ document, pkcs7 }` | `{ pkcs7, signers }` | 400 · 503 |
| `GET /api/health` | — | `{ ok: true }` | 503 |

`/frontend/*`: `challenge`, `timestamp/pkcs7`, `mobile/auth`, `mobile/sign`, `mobile/status`, `mobile/upload`. `/backend/*`, `/ping`, `/info` — 404.

`user` = `{ name, pinfl, tin, organizationTin, organization, title }`

## Три правила, в которых легко ошибиться

1. В запросах к e-imzo-server передаются `Host` (ваш зарегистрированный домен) и `X-Real-IP` (IP пользователя).
2. Тело запроса — Base64 или form-urlencoded, никогда не JSON.
3. Сетевая ошибка или статус `-1` — это **503**, а не «неверная подпись».

## Контрактный тест

Один тест (`examples/e2e/contract.test.ts`) запускается для каждого бэкенда.

<<< @/../../../examples/e2e/contract.test.ts{ts} [contract.test.ts]
