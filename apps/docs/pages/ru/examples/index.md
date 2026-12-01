---
title: "Примеры"
description: "18 полных примеров E-IMZO: React, Vue, Angular, Svelte, Next.js, Nuxt, Web Components, Expo и Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot."
---

# Примеры

Любой фронтенд работает с любым бэкендом: все следуют одному [API-контракту](/ru/examples/contract). CI проверяет каждый бэкенд по контракту, а каждый фронтенд — в настоящем браузере.

## Фронтенд

| | | |
| --- | --- | --- |
| [React](/ru/frameworks/react) | `useImzo`, `useKeys`, `useLogin`, `useSign` | [`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) |
| [Vue](/ru/frameworks/vue) | composables | [`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) |
| [Angular](/ru/frameworks/angular) | signals, zoneless | [`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) |
| [Svelte](/ru/frameworks/svelte) | stores | [`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) |
| [Next.js](/ru/frameworks/nextjs) | full stack | [`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) |
| [Nuxt](/ru/frameworks/nuxt) | full stack | [`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) |
| [Vanilla TS](/ru/frameworks/vanilla-js) | `@imzokit/core` | [`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) |
| [Web Components](/ru/frameworks/web-components) | CDN, no build | [`examples/frontend/web-components`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/web-components) |
| [React Native / Expo](/ru/frameworks/react-native) | ID-CARD | [`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo) |

## Бэкенд

| | | |
| --- | --- | --- |
| [Express](/ru/frameworks/node-express) | `@imzokit/server` | [`examples/backend/express`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/express) |
| [Fastify](/ru/frameworks/fastify) | `@imzokit/server` | [`examples/backend/fastify`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastify) |
| [Hono](/ru/frameworks/hono) | Node · Bun · Deno · Workers | [`examples/backend/hono`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/hono) |
| [NestJS](/ru/frameworks/nestjs) | module + controller | [`examples/backend/nestjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/nestjs) |
| [FastAPI](/ru/frameworks/fastapi) | Python | [`examples/backend/fastapi`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastapi) |
| [Django](/ru/frameworks/django) | Python | [`examples/backend/django`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/django) |
| [PHP · Laravel](/ru/frameworks/laravel) | PHP 8.2 | [`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) |
| [Go](/ru/frameworks/go) | stdlib | [`examples/backend/go`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/go) |
| [Spring Boot](/ru/frameworks/spring-boot) | Java 21 | [`examples/backend/spring-boot`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/spring-boot) |

## Сервер

[Docker Compose + nginx, Caddy, systemd](/ru/guides/e-imzo-server) · [`examples/server`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/server)

## Запуск за две минуты (без E-IMZO)

Демо-режим использует фиктивный ключ и фиктивный e-imzo-server, поэтому все сценарии можно попробовать до получения E-IMZO, VPN-ключа и API-ключа.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
pnpm install && pnpm build
pnpm mock-server                                  # :8080
pnpm --filter @examples/backend-express start     # :3000
pnpm --filter @examples/frontend-react dev        # http://localhost:5173/?mock
```
