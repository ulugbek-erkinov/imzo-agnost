# ImzoKit examples

Complete, runnable E-IMZO apps. **Every frontend works with every backend**: they all speak
the same small HTTP contract, and CI checks each one against it.

| Folder | What | Checked in CI |
| --- | --- | --- |
| [`frontend/vanilla`](frontend/vanilla) | TypeScript + `@imzokit/core`, no framework | browser test |
| [`frontend/react`](frontend/react) | React 19 hooks: `useImzo`, `useKeys`, `useLogin`, `useSign` | browser test |
| [`frontend/vue`](frontend/vue) | Vue 3 composables (same names) | browser test |
| [`frontend/svelte`](frontend/svelte) | Svelte 5 stores: `keysStore`, `loginStore`, `signStore` | browser test |
| [`frontend/angular`](frontend/angular) | Angular 22 signals: `injectKeys`, `injectLogin`, `injectSign` | browser test |
| [`frontend/nextjs`](frontend/nextjs) | Next.js App Router, frontend **and** backend in one app | browser + contract |
| [`frontend/nuxt`](frontend/nuxt) | Nuxt 4: Nitro server routes **and** Vue composables in one app | browser + contract |
| [`frontend/web-components`](frontend/web-components) | `<imzo-*>` elements from one CDN `<script>`, no build | browser test |
| [`mobile/expo`](mobile/expo) | React Native / Expo app with the E-IMZO ID-CARD app | typecheck |
| [`backend/express`](backend/express) | Express 5 + `@imzokit/server` | contract |
| [`backend/fastify`](backend/fastify) | Fastify 5 + `@imzokit/server` | contract |
| [`backend/hono`](backend/hono) | Hono (Node, Bun, Deno, Workers) + `@imzokit/server` | contract |
| [`backend/nestjs`](backend/nestjs) | NestJS 12 module + controller | contract |
| [`backend/fastapi`](backend/fastapi) | Python, FastAPI + httpx | contract |
| [`backend/django`](backend/django) | Python, Django | contract |
| [`backend/php`](backend/php) | Plain PHP 8.2 + a Laravel drop-in (`laravel/`) | contract |
| [`backend/go`](backend/go) | Go standard library only | contract |
| [`backend/spring-boot`](backend/spring-boot) | Java 21, Spring Boot 4 | contract |
| [`server/docker-compose`](server/docker-compose) | e-imzo-server + Redis + nginx + your app | `compose config` |
| [`server/caddy`](server/caddy), [`server/systemd`](server/systemd) | Caddy instead of nginx; e-imzo-server as a service | — |

## Run one in two minutes, without E-IMZO

Demo mode signs with a fake key and a fake e-imzo-server, so you can click through every
flow before you have E-IMZO, a VPN key or an API key.

```sh
pnpm install && pnpm build                # once, from the repo root
pnpm mock-server                          # terminal 1: fake e-imzo-server on :8080
                                          # (outside this repo: npx imzokit mock-server)
pnpm --filter @examples/backend-express start   # terminal 2: backend on :3000
pnpm --filter @examples/frontend-react dev      # terminal 3: open http://localhost:5173/?mock
```

Swap `backend-express` for any other backend and `frontend-react` for any other frontend.
Python, PHP, Go and Java backends start with their own tools; see each folder's README.
Without `?mock` the page talks to the real E-IMZO on your computer.

## The contract

Your backend exposes five things. The browser never talks to e-imzo-server directly.

| Route | Body | Success | Errors |
| --- | --- | --- | --- |
| `GET/POST /frontend/*` | as sent | e-imzo-server's reply, `Cache-Control: no-store` | 404 outside the allowlist |
| `POST /api/auth/login` | PKCS#7 of the challenge (text) | `{ user }` | 400 bad input, 401 rejected, 503 outage |
| `POST /api/auth/mobile` | `{ documentId }` | `{ user }` | 400, 401, 503 |
| `POST /api/documents/verify` | `{ document, pkcs7 }` (Base64) | `{ pkcs7, signers }` | 400 rejected or other bytes, 503 |
| `GET /api/health` | — | `{ ok: true, … }` | 503 |

Allowlisted `/frontend/*` routes: `challenge`, `timestamp/pkcs7`, `mobile/auth`,
`mobile/sign`, `mobile/status`, `mobile/upload`. `/backend/*`, `/ping` and `/info` are never
exposed. `user` is `{ name, pinfl, tin, organizationTin, organization, title }`.

Three rules every backend follows, because they are easy to get wrong:

1. Calls to e-imzo-server carry `Host` (your registered domain) and `X-Real-IP` (the user).
2. Request bodies are raw Base64 or form-urlencoded, never JSON.
3. A network error or status `-1` is **503**, not "invalid signature".

The TypeScript backends get all of this from `createImzoHandlers` in `@imzokit/server`;
the other languages implement it in one small file (`eimzo.py`, `EimzoServer.php`,
`eimzo.go`, `EimzoServer.java`).

## Tests

```sh
pnpm examples:e2e                                 # contract test against every JS backend
pnpm --filter @examples/e2e contract fastapi go   # or pick any backends (needs uv, go, php, mvn)
pnpm examples:browser                             # click through every frontend in Chrome
```

## Copying an example into your project

Each folder is self-contained. Replace `"workspace:^"` with the published version (for
example `"@imzokit/server": "^0.1.0"`), and `@examples/shared` with your own copy of
[`frontend/shared`](frontend/shared) (about 80 lines: the API client, demo mode and styles).
