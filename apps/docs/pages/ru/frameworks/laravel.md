---
title: "E-IMZO в PHP · Laravel"
description: "Проверка подписи E-IMZO на бэкенде PHP · Laravel: вход по challenge, ID-карта, проверка документа и прокси e-imzo-server. Полный рабочий пример."
---

# E-IMZO в PHP · Laravel

Один небольшой файл содержит клиент e-imzo-server и логику эндпоинтов. Он соблюдает три правила: передаёт `Host` и `X-Real-IP`, отправляет тело в Base64 или form-urlencoded (не JSON), а при сетевой ошибке возвращает 503, а не «неверную подпись».

::: tip
Этот код проходит один и тот же контрактный тест в каждом pull request (`examples/e2e`).
:::

## Установка

```sh
# PHP 8.2+, ext-curl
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
<<< @/../../../examples/backend/php/laravel/app/Http/Controllers/EimzoController.php{php} [app/Http/Controllers/EimzoController.php]
<<< @/../../../examples/backend/php/laravel/routes/eimzo.php{php} [routes/eimzo.php]
<<< @/../../../examples/backend/php/laravel/app/Providers/EimzoServiceProvider.php{php} [app/Providers/EimzoServiceProvider.php]
<<< @/../../../examples/backend/php/laravel/config/eimzo.php{php} [config/eimzo.php]
<<< @/../../../examples/backend/php/src/EimzoServer.php{php} [src/EimzoServer.php]
<<< @/../../../examples/backend/php/public/index.php{php} [public/index.php (plain PHP)]
:::

::: info
`src/EimzoServer.php` не зависит от фреймворка: тот же класс работает в Laravel, Symfony, Yii и чистом PHP. Для Laravel добавьте `"ImzoKit\\Example\\": "eimzo/"` в autoload composer.
:::

## Демо-режим (без E-IMZO)

```sh
npx imzokit mock-server     # фиктивный e-imzo-server на 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Полный пример

[`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) · Установка e-imzo-server: [e-imzo-server](/ru/guides/e-imzo-server)
