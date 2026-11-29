---
title: "Go bilan E-IMZO"
description: "Go backendida E-IMZO imzosini tekshirish: kirish (challenge), ID-karta, hujjatni tekshirish va e-imzo-server proksi. Toʻliq ishlaydigan misol."
---

# Go bilan E-IMZO

Bitta kichik fayl e-imzo-server mijozi va endpoint mantigʻini oʻz ichiga oladi. U uchta qoidaga amal qiladi: `Host` va `X-Real-IP` sarlavhalari yuboriladi, so'rov tanasi JSON emas (Base64 yoki form-urlencoded), tarmoq xatosi esa 503 qaytaradi ("imzo noto'g'ri" emas).

::: tip
Bu kod har bir PR da bir xil kontrakt testidan oʻtadi (`examples/e2e`).
:::

## Oʻrnatish

```sh
go 1.22+  # standard library only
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
<<< @/../../../examples/backend/go/main.go{go} [main.go]
<<< @/../../../examples/backend/go/eimzo.go{go} [eimzo.go]
:::

## Demo rejimi (E-IMZO siz)

```sh
npx imzokit mock-server     # soxta e-imzo-server: 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Toʻliq misol

[`examples/backend/go`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/go) · Serverni oʻrnatish: [e-imzo-server](/guides/e-imzo-server)
