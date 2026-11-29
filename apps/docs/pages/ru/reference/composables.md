---
title: "Хуки, composables, signals и stores"
description: "API ImzoKit: хуки React, composables Vue, signals Angular и stores Svelte — useLogin, useKeys, useSign, useMobileSign. Состояние, ошибки и QR."
---

# Хуки, composables, signals и stores

Все четыре фреймворка используют один механизм из `@imzokit/core` (`createAction`, `createLogin`, `autoLoadKeys`, `createMobileProgress`), поэтому имена и поведение одинаковы. Отличается только способ чтения значения: рендер в React, ref во Vue, signal в Angular, store в Svelte.

## Таблица соответствия

| | React | Vue | Angular | Svelte |
| --- | --- | --- | --- | --- |
| Подключение | `<ImzoProvider options>` | `app.use(createImzoPlugin(options))` | `provideImzo(options)` | `imzoStore(options)` |
| Состояние | `useImzo()` | `useImzo().state` | `injectImzo().state()` | `$imzo` |
| Ключи | `useKeys()` | `useKeys()` | `injectKeys()` | `keysStore(store)` |
| Вход (весь сценарий) | `useLogin()` | `useLogin()` | `injectLogin()` | `loginStore(store)` |
| Подпись | `useSign()` | `useSign()` | `injectSign()` | `signStore(store)` |
| Мобильный (ID-карта) | `useMobileSign()` | `useMobileSign()` | `injectMobileSign()` | `mobileSignStore(store)` |
| Чтение значения | `x.pending` | `x.pending.value` | `x.pending()` | `$x.pending` |

## `useLogin`: весь вход

Один вызов берёт challenge из `/frontend/challenge`, подписывает его ключом (или приложением E-IMZO на телефоне), отправляет на бэкенд и кладёт его JSON в `result`.

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx{tsx} [React]
<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [Vue]
<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [Angular]
<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [Svelte]
:::

## Типы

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

## Правила

- Состояние обновляет только последний `run()`: двойной клик не покажет устаревший результат.
- Любая ошибка становится `ImzoError`; проверяйте `error.code`: `NOT_RUNNING` (E-IMZO не установлен), `PERMISSION_DENIED` (разрешение Chrome), `SERVER_STATUS` (бэкенд отказал; `error.status` = 401/400/503).
- `prompt` хранит QR-код или deeplink во время ожидания и очищается в конце; `event` — последнее «сырое» событие.
- `run()` также бросает исключение; добавьте `.catch(() => {})`, если показываете `error`.

## Без фреймворка (core)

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

[React](/ru/frameworks/react) · [Vue](/ru/frameworks/vue) · [Angular](/ru/frameworks/angular) · [Svelte](/ru/frameworks/svelte) · [Vanilla](/ru/frameworks/vanilla-js)
