# ImzoKit — E-IMZO SDK for JavaScript and TypeScript

**E-IMZO** (elektron raqamli imzo, ERI, ЭЦП) integration for the web, mobile and backend, in one typed SDK.
Desktop E-IMZO, the E-IMZO ID-CARD phone app and e-imzo-server, with ready adapters for React, Vue, Angular,
Svelte, Web Components, React Native and Node.js.

[Hujjatlar (oʻzbekcha)](https://ulugbek-erkinov.github.io/imzokit/) ·
[Documentation (English)](https://ulugbek-erkinov.github.io/imzokit/en/) ·
[Документация (русский)](https://ulugbek-erkinov.github.io/imzokit/ru/)

> ImzoKit is the new name of **imzo-agnost**. Existing apps keep working through
> [`@imzokit/compat`](https://ulugbek-erkinov.github.io/imzokit/en/migrate).
> ImzoKit is an independent, unofficial project; it wraps the official E-IMZO software and never redistributes it.

```sh
npm i @imzokit/core
```

```tsx
// React — the same hooks exist for Vue (composables), Angular (signals) and Svelte (stores)
import { ImzoProvider, useKeys, useLogin } from '@imzokit/react';

function Login() {
  const { keys } = useKeys();                    // desktop keys: PFX, YTKS, ID card, BAIK, CKC
  const login = useLogin<{ user: Person }>();    // challenge → sign → POST /api/auth/login
  return (
    <>
      <button onClick={() => login.run(keys[0])}>Kalit bilan kirish</button>
      <button onClick={() => login.run('mobile')}>E-IMZO ilovasi (ID-karta)</button>
      {login.prompt?.type === 'qr' && <div dangerouslySetInnerHTML={{ __html: login.prompt.svg }} />}
      {login.result && <p>Salom, {login.result.user.name}</p>}
    </>
  );
}
// <ImzoProvider options={{ mobile: '/frontend/mobile' }}><Login /></ImzoProvider>
```

```ts
// Backend (Express, Fastify, Hono, NestJS, Next.js…): ready endpoint logic
import { createImzoHandlers, createImzoServer } from '@imzokit/server';

const api = createImzoHandlers(createImzoServer({ baseUrl: 'http://e-imzo-server:8080', host: 'example.uz' }));
app.post('/api/auth/login', express.text({ type: '*/*' }), async (req, res) => {
  const { status, body } = await api.login(req.body, { userIp: req.ip }); // 200 · 400 · 401 · 503
  res.status(status).json(body);
});
```

## Examples

[`examples/`](examples) holds 18 complete apps, and **every frontend works with every backend**:
React, Vue, Angular, Svelte, Next.js, Nuxt, vanilla TS, Web Components (CDN), React Native / Expo, and
Express, Fastify, Hono, NestJS, FastAPI, Django, PHP / Laravel, Go, Spring Boot, plus e-imzo-server
deployment with Docker Compose, nginx, Caddy and systemd. CI runs one contract test against every
backend and clicks through every frontend in Chrome.

Try them without E-IMZO, a VPN or an API key:

```sh
pnpm install && pnpm build
pnpm mock-server                                 # fake e-imzo-server (npx imzokit mock-server)
pnpm --filter @examples/backend-express start
pnpm --filter @examples/frontend-react dev       # open http://localhost:5173/?mock
```

## Why ImzoKit

- **Matches E-IMZO 6.3.7 exactly.** Plugin methods and types are generated from E-IMZO's own `apidoc`
  (11 plugins, 43 methods); a new E-IMZO release becomes a reviewable diff.
- **Hooks for every framework.** `useLogin`, `useKeys`, `useSign`, `useMobileSign` with the same names and
  behaviour in React, Vue, Angular and Svelte; `createImzoHandlers` gives every Node backend the same endpoints.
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
| [`imzokit`](packages/cli) | CLI: `doctor`, `apidoc`, `server`, `mock-server`, `migrate` |
| [`@imzokit/gost`](packages/gost) · [`protocol`](packages/protocol) · [`transport`](packages/transport) | Building blocks |

## Development

Requires Node.js 26 (see `.nvmrc`; 22+ works) and pnpm 12.

```sh
pnpm install
pnpm build && pnpm test      # all packages, via Turborepo
pnpm lint && pnpm typecheck
pnpm docs:dev                # VitePress docs on http://localhost:5173/imzokit/
pnpm examples:e2e            # contract test for every JS backend example
pnpm examples:browser        # every frontend example in Chrome
npx imzokit doctor           # check E-IMZO on this computer
```

New E-IMZO version? Run `npx imzokit apidoc --out spec/apidoc` on a computer with E-IMZO, then
`pnpm codegen`, and review the diff. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

[ISC](LICENSE)
