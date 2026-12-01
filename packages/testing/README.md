# @imzokit/testing

Test E-IMZO code without E-IMZO: a mock desktop E-IMZO, a mock e-imzo-server and fixtures.

```sh
npm i @imzokit/testing
```

## Usage

```ts
import { fixtures, mockEimzo, mockEimzoServer, mockPkcs7 } from '@imzokit/testing';

const store = createImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
const server = mockEimzoServer();          // .fetch implements e-imzo-server
const pkcs7 = mockPkcs7('pfx-key-1', btoa('hello'), false);
```

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/guides/testing) · [English](https://ulugbek-erkinov.github.io/imzokit/en/guides/testing) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/guides/testing)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/testing](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/testing)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
