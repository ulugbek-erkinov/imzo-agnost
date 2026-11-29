---
title: "PHP · Laravel bilan E-IMZO"
description: "PHP · Laravel backendida E-IMZO imzosini tekshirish: kirish (challenge), ID-karta, hujjatni tekshirish va e-imzo-server proksi. Toʻliq ishlaydigan misol."
---

# PHP · Laravel bilan E-IMZO

Bitta kichik fayl e-imzo-server mijozi va endpoint mantigʻini oʻz ichiga oladi. U uchta qoidaga amal qiladi: `Host` va `X-Real-IP` sarlavhalari yuboriladi, so'rov tanasi JSON emas (Base64 yoki form-urlencoded), tarmoq xatosi esa 503 qaytaradi ("imzo noto'g'ri" emas).

::: tip
Bu kod har bir PR da bir xil kontrakt testidan oʻtadi (`examples/e2e`).
:::

## Oʻrnatish

```sh
# PHP 8.2+, ext-curl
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
<<< @/../../../examples/backend/php/laravel/app/Http/Controllers/EimzoController.php{php} [app/Http/Controllers/EimzoController.php]
<<< @/../../../examples/backend/php/laravel/routes/eimzo.php{php} [routes/eimzo.php]
<<< @/../../../examples/backend/php/laravel/app/Providers/EimzoServiceProvider.php{php} [app/Providers/EimzoServiceProvider.php]
<<< @/../../../examples/backend/php/laravel/config/eimzo.php{php} [config/eimzo.php]
<<< @/../../../examples/backend/php/src/EimzoServer.php{php} [src/EimzoServer.php]
<<< @/../../../examples/backend/php/public/index.php{php} [public/index.php (plain PHP)]
:::

::: info
`src/EimzoServer.php` freymvorkga bogʻliq emas: Laravel, Symfony, Yii yoki oddiy PHP da bir xil ishlaydi. Laravel uchun `composer.json` ga `"ImzoKit\\Example\\": "eimzo/"` autoload qoʻshing.
:::

## Demo rejimi (E-IMZO siz)

```sh
npx imzokit mock-server     # soxta e-imzo-server: 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Toʻliq misol

[`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) · Serverni oʻrnatish: [e-imzo-server](/guides/e-imzo-server)
