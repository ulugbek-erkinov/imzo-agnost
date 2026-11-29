---
title: "Quick start"
description: "Log in and sign a document with E-IMZO in 5 minutes: a frontend (React, Vue, Angular, Svelte or JS) and a backend (Node, Python, PHP, Go, Java). Demo mode without E-IMZO."
---

# Quick start

You need two parts. The frontend signs with E-IMZO on the user's computer (or the ID card on a phone); the backend verifies through e-imzo-server. The browser never talks to e-imzo-server directly.

## 1. Install

::: code-group

```sh [npm]
npm i @imzokit/core        # browser (React: @imzokit/react, Vue: @imzokit/vue, …)
npm i @imzokit/server      # backend
```

```sh [pnpm]
pnpm add @imzokit/core
pnpm add @imzokit/server
```

:::

## 2. Frontend: login is one call

`createLogin` (`useLogin` in React) fetches a challenge, signs it and sends it to your backend:

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [React]
<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [JavaScript]
:::

## 3. Backend: ready endpoints

`createImzoHandlers` gives ready logic for login, mobile login, document verification and health:

<<< @/../../../examples/backend/express/src/server.ts{ts} [server.ts]

## 4. Run it without E-IMZO

A fake e-imzo-server and `?mock` in the frontend let you try everything right now:

```sh
npx imzokit mock-server                                  # 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 node server.ts     # :3000
# → http://localhost:5173/?mock
```

## Next

Pick your framework: [React](/en/frameworks/react) · [Vue](/en/frameworks/vue) · [Angular](/en/frameworks/angular) · [Svelte](/en/frameworks/svelte) · [Python](/en/frameworks/fastapi) · [PHP](/en/frameworks/laravel) · [Go](/en/frameworks/go) · [Java](/en/frameworks/spring-boot). Real server: [e-imzo-server](/en/guides/e-imzo-server).
