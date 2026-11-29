---
title: "NestJS bilan E-IMZO"
description: "NestJS backendida E-IMZO imzosini tekshirish: kirish (challenge), ID-karta, hujjatni tekshirish va e-imzo-server proksi. Toʻliq ishlaydigan misol."
---

# NestJS bilan E-IMZO

`createImzoHandlers` tayyor endpoint mantigʻini beradi (kirish, mobil kirish, hujjatni tekshirish, health). U natijani 200/400/401/503 statuslariga oʻgiradi. `/frontend/*` proksi esa faqat ruxsat etilgan yoʻllarni uzatadi. Freymvorkda faqat marshrutlarni ulash qoladi.

::: tip
Bu kod har bir PR da bir xil kontrakt testidan oʻtadi (`examples/e2e`).
:::

## Oʻrnatish

```sh
npm i @imzokit/server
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
<<< @/../../../examples/backend/nestjs/src/imzo.config.ts{ts} [src/imzo.config.ts]
<<< @/../../../examples/backend/nestjs/src/imzo.module.ts{ts} [src/imzo.module.ts]
<<< @/../../../examples/backend/nestjs/src/imzo.controller.ts{ts} [src/imzo.controller.ts]
<<< @/../../../examples/backend/nestjs/src/main.ts{ts} [src/main.ts]
:::

## Demo rejimi (E-IMZO siz)

```sh
npx imzokit mock-server     # soxta e-imzo-server: 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Toʻliq misol

[`examples/backend/nestjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/nestjs) · Serverni oʻrnatish: [e-imzo-server](/guides/e-imzo-server)
