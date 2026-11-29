---
title: "Hono bilan E-IMZO"
description: "Hono backendida E-IMZO imzosini tekshirish: kirish (challenge), ID-karta, hujjatni tekshirish va e-imzo-server proksi. Toʻliq ishlaydigan misol."
---

# Hono bilan E-IMZO

`createImzoHandlers` tayyor endpoint mantigʻini beradi (kirish, mobil kirish, hujjatni tekshirish, health). U natijani 200/400/401/503 statuslariga oʻgiradi. `/frontend/*` proksi esa faqat ruxsat etilgan yoʻllarni uzatadi. Freymvorkda faqat marshrutlarni ulash qoladi.

::: tip
Bu kod har bir PR da bir xil kontrakt testidan oʻtadi (`examples/e2e`).
:::

## Oʻrnatish

```sh
npm i @imzokit/server hono @hono/node-server
```

## Endpointlar

| | |
| --- | --- |
| `GET/POST /frontend/*` | e-imzo-server ga proksi (faqat ruxsat etilganlar) |
| `POST /api/auth/login` | PKCS#7 → `{ user }` |
| `POST /api/auth/mobile` | `{ documentId }` → `{ user }` |
| `POST /api/documents/verify` | `{ document, pkcs7 }` → `{ pkcs7, signers }` |
| `GET /api/health` | `{ ok }` |

## Kod

::: code-group
<<< @/../../../examples/backend/hono/src/app.ts{ts} [src/app.ts]
<<< @/../../../examples/backend/hono/src/server.ts{ts} [src/server.ts]
:::

## Demo rejimi (E-IMZO siz)

```sh
npx imzokit mock-server     # soxta e-imzo-server: 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Toʻliq misol

[`examples/backend/hono`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/hono) · Serverni oʻrnatish: [e-imzo-server](/guides/e-imzo-server)
