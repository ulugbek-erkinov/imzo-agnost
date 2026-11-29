---
title: "E-IMZO with PHP · Laravel"
description: "Verify E-IMZO signatures in a PHP · Laravel backend: challenge login, ID card, document verification and the e-imzo-server proxy. A complete working example."
---

# E-IMZO with PHP · Laravel

One small file holds the e-imzo-server client and the endpoint logic. It follows three rules: send `Host` and `X-Real-IP`, use Base64 or form-urlencoded bodies (never JSON), and return 503 for a network error instead of "invalid signature".

::: tip
This code passes the same contract test on every pull request (`examples/e2e`).
:::

## Install

```sh
# PHP 8.2+, ext-curl
```

## Endpoints

| | |
| --- | --- |
| `GET/POST /frontend/*` | proxy to e-imzo-server (allowlist only) |
| `POST /api/auth/login` | PKCS#7 → `{ user }` |
| `POST /api/auth/mobile` | `{ documentId }` → `{ user }` |
| `POST /api/documents/verify` | `{ document, pkcs7 }` → `{ pkcs7, signers }` |
| `GET /api/health` | `{ ok }` |

## Code

::: code-group
<<< @/../../../examples/backend/php/laravel/app/Http/Controllers/EimzoController.php{php} [app/Http/Controllers/EimzoController.php]
<<< @/../../../examples/backend/php/laravel/routes/eimzo.php{php} [routes/eimzo.php]
<<< @/../../../examples/backend/php/laravel/app/Providers/EimzoServiceProvider.php{php} [app/Providers/EimzoServiceProvider.php]
<<< @/../../../examples/backend/php/laravel/config/eimzo.php{php} [config/eimzo.php]
<<< @/../../../examples/backend/php/src/EimzoServer.php{php} [src/EimzoServer.php]
<<< @/../../../examples/backend/php/public/index.php{php} [public/index.php (plain PHP)]
:::

::: info
`src/EimzoServer.php` is framework-neutral: the same class works in Laravel, Symfony, Yii or plain PHP. For Laravel add `"ImzoKit\\Example\\": "eimzo/"` to composer autoload.
:::

## Demo mode (no E-IMZO)

```sh
npx imzokit mock-server     # fake e-imzo-server on 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Full example

[`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) · Deploying e-imzo-server: [e-imzo-server](/en/guides/e-imzo-server)
