# @imzokit/server

E-IMZO server SDK: verify signatures with e-imzo-server, ready login and verification endpoints, a safe /frontend proxy.

```sh
npm i @imzokit/server
```

## Usage

```ts
import { createImzoHandlers, createImzoServer } from '@imzokit/server';
import { imzoFrontendProxy } from '@imzokit/server/express';

const eimzo = createImzoServer({ baseUrl: 'http://e-imzo-server:8080', host: 'example.uz' });
const api = createImzoHandlers(eimzo);

app.use(imzoFrontendProxy({ upstream: 'http://e-imzo-server:8080', host: 'example.uz' }));
app.post('/api/auth/login', express.text({ type: '*/*' }), async (req, res) => {
  const { status, body } = await api.login(req.body, { userIp: req.ip ?? '' }); // 200 · 400 · 401 · 503
  res.status(status).json(body); // body.user = { name, pinfl, tin, … }
});
```

## API

| | |
| --- | --- |
| `createImzoServer({ baseUrl, host })` | `challenge`, `auth`, `timestamp`, `verifyAttached`, `verifyDetached`, `join`, `mobile.*`, `health` — results are `ok` / `rejected` / `infrastructure` |
| `createImzoHandlers(server)` | `login`, `mobileLogin`, `verifyDocument`, `health` → `{ status: 200·400·401·503, body }` for any framework |
| `createFrontendProxy` · `/express` | Forwards only the browser routes, adds `Host` and `X-Real-IP`, answers 503 when e-imzo-server is down |
| `personOf(subject)` | `{ name, pinfl, tin, organizationTin, organization, title }` |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/node-express) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/node-express) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/node-express)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/server](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/server)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
