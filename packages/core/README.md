# @imzokit/core

Framework-free E-IMZO store: finds desktop E-IMZO or falls back to the ID card, keys, signing, login.

```sh
npm i @imzokit/core
```

## Usage

```ts
import { autoLoadKeys, createImzo, createLogin } from '@imzokit/core';

const qrBox = document.querySelector('#qr') as HTMLElement;
const store = createImzo({ mobile: '/frontend/mobile' });
const login = createLogin<{ user: { name: string } }>(store);
autoLoadKeys(store); // keys appear in store.getSnapshot().keys
await store.connect();

const [key] = store.getSnapshot().keys;
const { user } = key
  ? await login(key) // desktop E-IMZO
  : await login('mobile', { onEvent: (e) => e.type === 'qr' && (qrBox.innerHTML = e.svg) }); // phone
console.log(`Salom, ${user.name}`);
```

## API

| | |
| --- | --- |
| `createImzo(options)` | The store: `connect()`, `refreshKeys()`, `sign(key, data)`, `mobileSign(intent)`, `getSnapshot()`, `subscribe()`, `dispose()` |
| `createLogin<U>(store, endpoints?)` | `login(key | "mobile", options?)`: challenge → sign → POST to your backend |
| `autoLoadKeys(store)` | Load keys once desktop E-IMZO is ready |
| `createAction(fn)` / `createMobileProgress()` | The observable state behind every framework adapter |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/vanilla-js) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/vanilla-js) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/vanilla-js)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/core](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/core)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
