---
title: "Hooks, composables, signals and stores"
description: "ImzoKit API: React hooks, Vue composables, Angular signals and Svelte stores — useLogin, useKeys, useSign, useMobileSign. State, errors and the QR prompt."
---

# Hooks, composables, signals and stores

All four frameworks share one mechanism in `@imzokit/core` (`createAction`, `createLogin`, `autoLoadKeys`, `createMobileProgress`), so names and behaviour are identical. Only the way you read a value differs: a render in React, a ref in Vue, a signal in Angular, a store in Svelte.

## Cheat sheet

| | React | Vue | Angular | Svelte |
| --- | --- | --- | --- | --- |
| Setup | `<ImzoProvider options>` | `app.use(createImzoPlugin(options))` | `provideImzo(options)` | `imzoStore(options)` |
| State | `useImzo()` | `useImzo().state` | `injectImzo().state()` | `$imzo` |
| Keys | `useKeys()` | `useKeys()` | `injectKeys()` | `keysStore(store)` |
| Login (whole flow) | `useLogin()` | `useLogin()` | `injectLogin()` | `loginStore(store)` |
| Sign | `useSign()` | `useSign()` | `injectSign()` | `signStore(store)` |
| Mobile (ID card) | `useMobileSign()` | `useMobileSign()` | `injectMobileSign()` | `mobileSignStore(store)` |
| Reading a value | `x.pending` | `x.pending.value` | `x.pending()` | `$x.pending` |

## `useLogin`: the whole login

One call fetches a challenge from `/frontend/challenge`, signs it with a key (or with the E-IMZO app on a phone), sends it to your backend and puts the backend's JSON in `result`.

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx{tsx} [React]
<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [Vue]
<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [Angular]
<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [Svelte]
:::

## Types

```ts
interface LoginEndpoints {
  challenge?: string;   // '/frontend/challenge'
  login?: string;       // '/api/auth/login'   (text/plain PKCS#7)
  mobileLogin?: string; // '/api/auth/mobile'  ({ documentId })
  fetch?: typeof fetch;
  headers?: Record<string, string>;
  credentials?: RequestCredentials; // 'same-origin'
}

type LoginTarget = KeyRef | 'mobile';

interface LoginOptions {
  sign?: SignOptions;                 // { detached?, timeoutMs?, signal? }
  mobile?: { presentation?: 'auto' | 'qr' | 'deeplink'; timeoutMs?: number; signal?: AbortSignal };
  onEvent?: (event: MobileEvent) => void;
}
```

```ts
interface ActionState<T> {
  pending: boolean;
  error: ImzoError | undefined;  // error.code: 'NOT_RUNNING' | 'PERMISSION_DENIED' | 'SERVER_STATUS' | …
  result: T | undefined;
}

type MobilePrompt =
  | { type: 'qr'; svg: string; code: string; hash: string; remainingMs?: number }
  | { type: 'deeplink'; url: string; code: string; hash: string; remainingMs?: number };
```

## Rules

- Only the latest `run()` updates the state, so a double click never shows a stale result.
- Every failure becomes an `ImzoError`; switch on `error.code`: `NOT_RUNNING` (E-IMZO not installed), `PERMISSION_DENIED` (Chrome permission), `SERVER_STATUS` (your backend said no; `error.status` is 401/400/503).
- `prompt` keeps the QR code or deeplink while waiting and clears when the flow ends; `event` is the latest raw event.
- `run()` also throws; add `.catch(() => {})` when you render `error` instead.

## Without a framework (core)

```ts
import { autoLoadKeys, createAction, createImzo, createLogin, createMobileProgress } from '@imzokit/core';

const store = createImzo({ mobile: '/frontend/mobile' });
autoLoadKeys(store);                    // load keys once desktop E-IMZO is ready
const login = createLogin<{ user: Person }>(store);

const action = createAction(login);     // { getSnapshot, subscribe, run, reset }
const progress = createMobileProgress(); // { getSnapshot: () => ({ event, prompt }), onEvent, clear }
action.subscribe(render);
progress.subscribe(render);

await action.run('mobile', { onEvent: progress.onEvent });
```

[React](/en/frameworks/react) · [Vue](/en/frameworks/vue) · [Angular](/en/frameworks/angular) · [Svelte](/en/frameworks/svelte) · [Vanilla](/en/frameworks/vanilla-js)
