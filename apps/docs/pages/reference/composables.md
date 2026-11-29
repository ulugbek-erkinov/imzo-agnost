---
title: "Hooks, composables, signals va stores"
description: "ImzoKit API: React hooks, Vue composables, Angular signals va Svelte stores — useLogin, useKeys, useSign, useMobileSign. Holat, xatolar, QR prompt."
---

# Hooks, composables, signals va stores

Toʻrtala freymvork bitta mexanizmdan foydalanadi: `@imzokit/core` dagi `createAction`, `createLogin`, `autoLoadKeys` va `createMobileProgress`. Shuning uchun nomlar va xatti-harakat bir xil. Farq faqat qiymatni oʻqish usulida: React da render, Vue da ref, Angular da signal, Svelte da store.

## Moslik jadvali

| | React | Vue | Angular | Svelte |
| --- | --- | --- | --- | --- |
| Ulash | `<ImzoProvider options>` | `app.use(createImzoPlugin(options))` | `provideImzo(options)` | `imzoStore(options)` |
| Holat | `useImzo()` | `useImzo().state` | `injectImzo().state()` | `$imzo` |
| Kalitlar | `useKeys()` | `useKeys()` | `injectKeys()` | `keysStore(store)` |
| Kirish (butun oqim) | `useLogin()` | `useLogin()` | `injectLogin()` | `loginStore(store)` |
| Imzolash | `useSign()` | `useSign()` | `injectSign()` | `signStore(store)` |
| Mobil (ID-karta) | `useMobileSign()` | `useMobileSign()` | `injectMobileSign()` | `mobileSignStore(store)` |
| Qiymatni oʻqish | `x.pending` | `x.pending.value` | `x.pending()` | `$x.pending` |

## `useLogin`: butun kirish oqimi

Bitta chaqiruv uchta ishni bajaradi: `/frontend/challenge` dan challenge oladi, uni kalit bilan (yoki telefonda E-IMZO ilovasi orqali) imzolaydi va backend ga yuboradi. Natijada backend qaytargan JSON `result` ga tushadi.

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx{tsx} [React]
<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [Vue]
<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [Angular]
<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [Svelte]
:::

## Turlar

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

## Qoidalar

- Faqat oxirgi `run()` holatni yangilaydi: ikki marta bosish eskirgan natija koʻrsatmaydi.
- Har qanday xato `ImzoError` ga aylanadi. `error.code` boʻyicha tarmoqlang: `NOT_RUNNING` (E-IMZO oʻrnatilmagan), `PERMISSION_DENIED` (Chrome ruxsati), `SERVER_STATUS` (backend rad etdi, `error.status` = 401/400/503).
- `prompt` QR kod yoki deeplink ni kutish davomida saqlab turadi, oqim tugagach yoʻqoladi. `event` esa oxirgi xom hodisa.
- `run()` xatoda ham `throw` qiladi. Agar xatoni `error` orqali koʻrsatsangiz, `.catch(() => {})` qoʻshing.

## Freymvorksiz (core)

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

[React](/frameworks/react) · [Vue](/frameworks/vue) · [Angular](/frameworks/angular) · [Svelte](/frameworks/svelte) · [Vanilla](/frameworks/vanilla-js)
