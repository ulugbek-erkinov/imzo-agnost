---
'@imzokit/core': minor
'@imzokit/react': minor
'@imzokit/vue': minor
'@imzokit/angular': minor
'@imzokit/svelte': minor
'@imzokit/server': minor
'@imzokit/gost': minor
'@imzokit/testing': minor
'imzokit': minor
---

Composables for every framework and ready-made backend endpoints.

- `@imzokit/core`: `createLogin` runs the whole login (challenge, sign with a desktop key or the
  E-IMZO mobile app, send to your backend); `createAction` and `autoLoadKeys` power every adapter.
- React `useLogin`; Vue `useKeys`, `useSign`, `useMobileSign`, `useLogin`; Angular `injectKeys`,
  `injectSign`, `injectMobileSign`, `injectLogin`; Svelte `keysStore`, `signStore`,
  `mobileSignStore`, `loginStore`. All share one state machine, so they behave the same.
- `@imzokit/server`: `createImzoHandlers` (login, mobile login, document verification, health,
  mapped to 200/400/401/503), `personOf`, and `ImzoError` re-exported.
- The `/frontend/*` proxy answers 503 (`{ status: -1 }`) when e-imzo-server is unreachable, instead
  of letting the framework turn the network error into a 500.
- `imzokit mock-server`: a fake e-imzo-server over HTTP for local development in any language.
