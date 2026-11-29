---
title: "E-IMZO with Fastify"
description: "Verify E-IMZO signatures in a Fastify backend: challenge login, ID card, document verification and the e-imzo-server proxy. A complete working example."
---

# E-IMZO with Fastify

`createImzoHandlers` gives ready endpoint logic (login, mobile login, document verification, health) mapped to 200/400/401/503, and the `/frontend/*` proxy forwards only the allowlisted routes. The framework only wires routes.

::: tip
This code passes the same contract test on every pull request (`examples/e2e`).
:::

## Install

```sh
npm i @imzokit/server fastify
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
<<< @/../../../examples/backend/fastify/src/server.ts{ts} [src/server.ts]
:::

## Demo mode (no E-IMZO)

```sh
npx imzokit mock-server     # fake e-imzo-server on 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 IMZO_HOST=localhost …
```

## Full example

[`examples/backend/fastify`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastify) · Deploying e-imzo-server: [e-imzo-server](/en/guides/e-imzo-server)
