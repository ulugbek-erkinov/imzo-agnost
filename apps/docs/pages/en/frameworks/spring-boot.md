---
title: "E-IMZO with Java · Spring Boot"
description: "Verify E-IMZO signatures in a Java · Spring Boot backend: challenge login, ID card, document verification and the e-imzo-server proxy. A complete working example."
---

# E-IMZO with Java · Spring Boot

One small file holds the e-imzo-server client and the endpoint logic. It follows three rules: send `Host` and `X-Real-IP`, use Base64 or form-urlencoded bodies (never JSON), and return 503 for a network error instead of "invalid signature".

::: tip
This code passes the same contract test on every pull request (`examples/e2e`).
:::

## Install

```sh
# Java 21, Spring Boot 4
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
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/EimzoController.java{java} [EimzoController.java]
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/EimzoServer.java{java} [EimzoServer.java]
<<< @/../../../examples/backend/spring-boot/src/main/java/uz/imzokit/example/Application.java{java} [Application.java]
<<< @/../../../examples/backend/spring-boot/src/main/resources/application.properties{properties} [application.properties]
<<< @/../../../examples/backend/spring-boot/pom.xml{xml} [pom.xml]
:::

::: warning
The JDK HTTP client sends `Host` only with `-Djdk.httpclient.allowRestrictedHeaders=host`; without it e-imzo-server rejects the call.
:::

## Demo mode (no E-IMZO)

```sh
npx imzokit mock-server     # fake e-imzo-server on 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Full example

[`examples/backend/spring-boot`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/spring-boot) · Deploying e-imzo-server: [e-imzo-server](/en/guides/e-imzo-server)
