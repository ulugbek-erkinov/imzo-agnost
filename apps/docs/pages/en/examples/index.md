---
title: "Examples"
description: "18 complete E-IMZO examples: React, Vue, Angular, Svelte, Next.js, Nuxt, Web Components, Expo and Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot."
---

# Examples

Every frontend works with every backend: they all follow one [API contract](/en/examples/contract). CI tests each backend against the contract and clicks through each frontend in a real browser.

## Frontend

| | | |
| --- | --- | --- |
| [React](/en/frameworks/react) | `useImzo`, `useKeys`, `useLogin`, `useSign` | [`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) |
| [Vue](/en/frameworks/vue) | composables | [`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) |
| [Angular](/en/frameworks/angular) | signals, zoneless | [`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) |
| [Svelte](/en/frameworks/svelte) | stores | [`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) |
| [Next.js](/en/frameworks/nextjs) | full stack | [`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) |
| [Nuxt](/en/frameworks/nuxt) | full stack | [`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) |
| [Vanilla TS](/en/frameworks/vanilla-js) | `@imzokit/core` | [`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) |
| [Web Components](/en/frameworks/web-components) | CDN, no build | [`examples/frontend/web-components`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/web-components) |
| [React Native / Expo](/en/frameworks/react-native) | ID-CARD | [`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo) |

## Backend

| | | |
| --- | --- | --- |
| [Express](/en/frameworks/node-express) | `@imzokit/server` | [`examples/backend/express`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/express) |
| [Fastify](/en/frameworks/fastify) | `@imzokit/server` | [`examples/backend/fastify`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastify) |
| [Hono](/en/frameworks/hono) | Node · Bun · Deno · Workers | [`examples/backend/hono`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/hono) |
| [NestJS](/en/frameworks/nestjs) | module + controller | [`examples/backend/nestjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/nestjs) |
| [FastAPI](/en/frameworks/fastapi) | Python | [`examples/backend/fastapi`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastapi) |
| [Django](/en/frameworks/django) | Python | [`examples/backend/django`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/django) |
| [PHP · Laravel](/en/frameworks/laravel) | PHP 8.2 | [`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) |
| [Go](/en/frameworks/go) | stdlib | [`examples/backend/go`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/go) |
| [Spring Boot](/en/frameworks/spring-boot) | Java 21 | [`examples/backend/spring-boot`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/spring-boot) |

## Server

[Docker Compose + nginx, Caddy, systemd](/en/guides/e-imzo-server) · [`examples/server`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/server)

## Run one in two minutes (no E-IMZO)

Demo mode uses a fake key and a fake e-imzo-server, so you can try every flow before you have E-IMZO, a VPN key or an API key.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
pnpm install && pnpm build
pnpm mock-server                                  # :8080
pnpm --filter @examples/backend-express start     # :3000
pnpm --filter @examples/frontend-react dev        # http://localhost:5173/?mock
```
