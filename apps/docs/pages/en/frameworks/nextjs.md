---
title: "E-IMZO with Next.js"
description: "E-IMZO digital signatures in Next.js: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Next.js

Frontend and backend in one app (App Router). Route handlers use `createImzoHandlers` and `createFrontendProxy`; the page is a client component with the React hooks.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/react @imzokit/server
```

## 1. Server side

<<< @/../../../examples/frontend/nextjs/lib/imzo.ts{ts} [lib/imzo.ts]

## 2. /frontend proxy

```ts [app/frontend/[...path]/route.ts]
export { frontendRoute as GET, frontendRoute as POST } from '@/lib/imzo';
```

## 3. Login endpoint

<<< @/../../../examples/frontend/nextjs/app/api/auth/login/route.ts{ts} [app/api/auth/login/route.ts]

## 4. Client component

<<< @/../../../examples/frontend/nextjs/app/demo.tsx{tsx} [app/demo.tsx]

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
