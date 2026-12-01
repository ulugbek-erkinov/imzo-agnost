---
title: "Misollar"
description: "E-IMZO uchun 18 ta toʻliq misol: React, Vue, Angular, Svelte, Next.js, Nuxt, Web Components, Expo va Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot."
---

# Misollar

Har bir frontend har bir backend bilan ishlaydi, chunki ularning barchasi bitta [API kontrakti](/examples/contract)ga amal qiladi. CI har bir backend ni shu kontrakt boʻyicha, har bir frontend ni esa haqiqiy brauzerda tekshiradi.

## Frontend

| | | |
| --- | --- | --- |
| [React](/frameworks/react) | `useImzo`, `useKeys`, `useLogin`, `useSign` | [`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) |
| [Vue](/frameworks/vue) | composables | [`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) |
| [Angular](/frameworks/angular) | signals, zoneless | [`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) |
| [Svelte](/frameworks/svelte) | stores | [`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) |
| [Next.js](/frameworks/nextjs) | full stack | [`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) |
| [Nuxt](/frameworks/nuxt) | full stack | [`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) |
| [Vanilla TS](/frameworks/vanilla-js) | `@imzokit/core` | [`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) |
| [Web Components](/frameworks/web-components) | CDN, no build | [`examples/frontend/web-components`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/web-components) |
| [React Native / Expo](/frameworks/react-native) | ID-CARD | [`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo) |

## Backend

| | | |
| --- | --- | --- |
| [Express](/frameworks/node-express) | `@imzokit/server` | [`examples/backend/express`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/express) |
| [Fastify](/frameworks/fastify) | `@imzokit/server` | [`examples/backend/fastify`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastify) |
| [Hono](/frameworks/hono) | Node · Bun · Deno · Workers | [`examples/backend/hono`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/hono) |
| [NestJS](/frameworks/nestjs) | module + controller | [`examples/backend/nestjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/nestjs) |
| [FastAPI](/frameworks/fastapi) | Python | [`examples/backend/fastapi`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/fastapi) |
| [Django](/frameworks/django) | Python | [`examples/backend/django`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/django) |
| [PHP · Laravel](/frameworks/laravel) | PHP 8.2 | [`examples/backend/php`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/php) |
| [Go](/frameworks/go) | stdlib | [`examples/backend/go`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/go) |
| [Spring Boot](/frameworks/spring-boot) | Java 21 | [`examples/backend/spring-boot`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/backend/spring-boot) |

## Server

[Docker Compose + nginx, Caddy, systemd](/guides/e-imzo-server) · [`examples/server`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/server)

## Ikki daqiqada ishga tushirish (E-IMZO siz)

Demo rejimida soxta kalit va soxta e-imzo-server ishlatiladi. Shuning uchun E-IMZO, VPN yoki API kalit hali boʻlmasa ham hamma oqimni sinab koʻrish mumkin.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
pnpm install && pnpm build
pnpm mock-server                                  # :8080
pnpm --filter @examples/backend-express start     # :3000
pnpm --filter @examples/frontend-react dev        # http://localhost:5173/?mock
```
