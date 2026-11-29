---
title: "E-IMZO в Java · Spring Boot"
description: "Проверка подписи E-IMZO на бэкенде Java · Spring Boot: вход по challenge, ID-карта, проверка документа и прокси e-imzo-server. Полный рабочий пример."
---

# E-IMZO в Java · Spring Boot

Один небольшой файл содержит клиент e-imzo-server и логику эндпоинтов. Он соблюдает три правила: передаёт `Host` и `X-Real-IP`, отправляет тело в Base64 или form-urlencoded (не JSON), а при сетевой ошибке возвращает 503, а не «неверную подпись».

::: tip
Этот код проходит один и тот же контрактный тест в каждом pull request (`examples/e2e`).
:::

## Установка

```sh
# Java 21, Spring Boot 4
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
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/EimzoController.java{java} [EimzoController.java]
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/EimzoServer.java{java} [EimzoServer.java]
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/Application.java{java} [Application.java]
<<< @/../../../examples/backend/spring-boot/src/main/resources/application.properties{properties} [application.properties]
<<< @/../../../examples/backend/spring-boot/pom.xml{xml} [pom.xml]
:::

::: warning
HTTP-клиент JDK отправляет `Host` только с `-Djdk.httpclient.allowRestrictedHeaders=host`, иначе e-imzo-server отклонит запрос.
:::

## Демо-режим (без E-IMZO)

```sh
npx imzokit mock-server     # фиктивный e-imzo-server на 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Полный пример

[`examples/backend/spring-boot`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/spring-boot) · Установка e-imzo-server: [e-imzo-server](/ru/guides/e-imzo-server)
