---
title: "API contract"
description: "The HTTP contract every ImzoKit example backend follows: /frontend proxy, /api/auth/login, /api/auth/mobile, /api/documents/verify, /api/health."
---

# API contract

Each backend exposes these five things. The browser never talks to e-imzo-server directly.

| Route | Body | 200 | Errors |
| --- | --- | --- | --- |
| `GET/POST /frontend/*` | — | e-imzo-server, `Cache-Control: no-store` | 404 |
| `POST /api/auth/login` | PKCS#7 (text) | `{ user }` | 400 · 401 · 503 |
| `POST /api/auth/mobile` | `{ documentId }` | `{ user }` | 400 · 401 · 503 |
| `POST /api/documents/verify` | `{ document, pkcs7 }` | `{ pkcs7, signers }` | 400 · 503 |
| `GET /api/health` | — | `{ ok: true }` | 503 |

`/frontend/*`: `challenge`, `timestamp/pkcs7`, `mobile/auth`, `mobile/sign`, `mobile/status`, `mobile/upload`. `/backend/*`, `/ping`, `/info` — 404.

`user` = `{ name, pinfl, tin, organizationTin, organization, title }`

## Three rules that are easy to get wrong

1. Calls to e-imzo-server carry `Host` (your registered domain) and `X-Real-IP` (the user).
2. Request bodies are raw Base64 or form-urlencoded, never JSON.
3. A network error or status `-1` is **503**, not "invalid signature".

## Contract test

One test (`examples/e2e/contract.test.ts`) runs against every backend.

<<< @/../../../examples/e2e/contract.test.ts{ts} [contract.test.ts]
