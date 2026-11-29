# ImzoKit — E-IMZO SDK for JavaScript and TypeScript

**E-IMZO** (elektron raqamli imzo, ERI, ЭЦП) integration for the web, mobile and backend, in one typed SDK.
Desktop E-IMZO, the E-IMZO ID-CARD phone app and e-imzo-server, with ready adapters for React, Vue, Angular,
Svelte, Web Components, React Native and Node.js.

[Hujjatlar (oʻzbekcha)](https://ulugbek-erkinov.github.io/imzokit/) ·
[Documentation (English)](https://ulugbek-erkinov.github.io/imzokit/en/) ·
[Документация (русский)](https://ulugbek-erkinov.github.io/imzokit/ru/)

> ImzoKit is the new name of **imzo-agnost**. Existing apps keep working through
> [`@imzokit/compat`](https://ulugbek-erkinov.github.io/imzokit/en/migrate/).
> ImzoKit is an independent, unofficial project; it wraps the official E-IMZO software and never redistributes it.

```sh
npm i @imzokit/core
```

```ts
import { createImzo } from '@imzokit/core';

const imzo = createImzo({ desktop: {}, mobile: '/frontend/mobile' });
const state = await imzo.connect(); // desktop E-IMZO, or the phone ID-card flow as a fallback

if (state.channel === 'desktop') {
  const [key] = await imzo.refreshKeys(); // PFX, YTKS, ID card, BAIK, CKC
  const { pkcs7 } = await imzo.sign(key, 'Hujjat matni');
}
```

```ts
// Backend: verify with e-imzo-server
import { createImzoServer } from '@imzokit/server';

const eimzo = createImzoServer({ baseUrl: 'http://e-imzo-server:8080', host: 'example.uz' });
const result = await eimzo.auth(pkcs7, { userIp });
// result.kind: 'ok' | 'rejected' (bad signature) | 'infrastructure' (VPN down: retry, do not reject the user)
```

## Why ImzoKit

- **Matches E-IMZO 6.3.7 exactly.** Plugin methods and types are generated from E-IMZO's own `apidoc`
  (11 plugins, 43 methods); a new E-IMZO release becomes a reviewable diff.
- **Every channel.** Desktop E-IMZO over `wss://127.0.0.1:64443`, the E-IMZO ID-CARD app (QR on desktop,
  `eimzo://` deeplink on phones), and a typed e-imzo-server client with multi-signature `joinAndVerify`.
- **Secure by default.** Key ids live in memory only, `/backend/*` cannot be bundled into a browser build,
  status `-1` (VPN down) is never reported as an invalid signature, no runtime dependencies in the core.
- **Ready for Chrome 147.** Handles the Local Network Access prompt that now guards every connection to `127.0.0.1`.
- **Verified cryptography.** The OzDSt 1106 hash for the mobile QR code matches the official JavaScript and Java
  implementations byte for byte (`spec/vectors`).

## Packages

| Package | For |
| --- | --- |
| [`@imzokit/core`](packages/core) | Picks the channel; state, keys, signing |
| [`@imzokit/desktop`](packages/desktop) | Desktop E-IMZO: typed calls, keys, `KeyHandle`, `KeyRing` |
| [`@imzokit/mobile`](packages/mobile) | E-IMZO ID-CARD: QR code, deeplink, polling |
| [`@imzokit/server`](packages/server) | e-imzo-server client, `/frontend` proxy (Fetch and Express) |
| [`@imzokit/react`](packages/react) · [`vue`](packages/vue) · [`angular`](packages/angular) · [`svelte`](packages/svelte) | Framework adapters |
| [`@imzokit/elements`](packages/elements) | Web Components for any HTML page (PHP, Laravel, Django); one 15 KB script |
| [`@imzokit/react-native`](packages/react-native) | React Native / Expo hook and config plugin |
| [`@imzokit/testing`](packages/testing) | Fake E-IMZO and e-imzo-server for your tests |
| [`@imzokit/compat`](packages/compat) | The imzo-agnost 1.x API |
| [`imzokit`](packages/cli) | CLI: `doctor`, `apidoc`, `server`, `migrate` |
| [`@imzokit/gost`](packages/gost) · [`protocol`](packages/protocol) · [`transport`](packages/transport) | Building blocks |

## Development

Requires Node.js 26 (see `.nvmrc`; 22+ works) and pnpm 12.

```sh
pnpm install
pnpm build && pnpm test      # all packages, via Turborepo
pnpm lint && pnpm typecheck
pnpm docs:dev                # docs site on http://localhost:4321/imzokit/
npx imzokit doctor           # check E-IMZO on this computer
```

New E-IMZO version? Run `npx imzokit apidoc --out spec/apidoc` on a computer with E-IMZO, then
`pnpm codegen`, and review the diff. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

[ISC](LICENSE)
