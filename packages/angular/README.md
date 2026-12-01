# @imzokit/angular

Angular signals for E-IMZO: standalone, zoneless, no decorators needed.

```sh
npm i @imzokit/angular
```

## Usage

```ts
// main.ts: bootstrapApplication(App, { providers: [provideImzo({ mobile: '/frontend/mobile' })] })
import { Component } from '@angular/core';
import { injectKeys, injectLogin, keyRefId, keyRefLabel } from '@imzokit/angular';

@Component({
  selector: 'app-login',
  template: `
    @if (login.result(); as reply) {
      <p>Salom, {{ reply.user.name }}</p>
    } @else {
      @for (key of keys.keys(); track keyRefId(key)) {
        <button (click)="login.run(key)">{{ keyRefLabel(key) }}</button>
      }
      <button (click)="login.run('mobile')">E-IMZO ilovasi (ID-karta)</button>
    }
  `,
})
export class Login {
  protected readonly keys = injectKeys(); // signals
  protected readonly login = injectLogin<{ user: { name: string } }>();
  protected readonly keyRefId = keyRefId;
  protected readonly keyRefLabel = keyRefLabel;
}
```

## API

| | |
| --- | --- |
| `provideImzo(options)` | For `bootstrapApplication` providers |
| `injectImzo()` | `{ state: Signal<ImzoSnapshot>, store }` |
| `injectKeys()` | `{ keys(), loading(), refresh() }` |
| `injectLogin<U>(endpoints?)` | `{ run, pending(), error(), result(), prompt(), event(), reset }` |
| `injectSign()` / `injectMobileSign()` | The same shape |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/angular) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/angular) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/angular)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/angular](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/angular)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
