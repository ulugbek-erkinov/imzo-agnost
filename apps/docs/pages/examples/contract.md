---
title: "API kontrakti"
description: "ImzoKit misollaridagi backend lar amal qiladigan HTTP kontrakt: /frontend proksi, /api/auth/login, /api/auth/mobile, /api/documents/verify, /api/health."
---

# API kontrakti

Har bir backend shu beshta narsani taqdim etadi. Brauzer e-imzo-server ga hech qachon toʻgʻridan-toʻgʻri murojaat qilmaydi.

| Route | Body | 200 | Errors |
| --- | --- | --- | --- |
| `GET/POST /frontend/*` | — | e-imzo-server, `Cache-Control: no-store` | 404 |
| `POST /api/auth/login` | PKCS#7 (text) | `{ user }` | 400 · 401 · 503 |
| `POST /api/auth/mobile` | `{ documentId }` | `{ user }` | 400 · 401 · 503 |
| `POST /api/documents/verify` | `{ document, pkcs7 }` | `{ pkcs7, signers }` | 400 · 503 |
| `GET /api/health` | — | `{ ok: true }` | 503 |

`/frontend/*`: `challenge`, `timestamp/pkcs7`, `mobile/auth`, `mobile/sign`, `mobile/status`, `mobile/upload`. `/backend/*`, `/ping`, `/info` — 404.

`user` = `{ name, pinfl, tin, organizationTin, organization, title }`

## Oson xato qilinadigan uchta qoida

1. e-imzo-server ga har bir chaqiruvda `Host` (roʻyxatdan oʻtgan domeningiz) va `X-Real-IP` (foydalanuvchi IP manzili) yuboriladi.
2. Soʻrov tanasi xom Base64 yoki form-urlencoded boʻladi, hech qachon JSON emas.
3. Tarmoq xatosi yoki `-1` statusi **503** qaytaradi, "imzo notoʻgʻri" emas.

## Kontrakt testi

Bitta test (`examples/e2e/contract.test.ts`) barcha backend larda ishga tushiriladi.

<<< @/../../../examples/e2e/contract.test.ts{ts} [contract.test.ts]
