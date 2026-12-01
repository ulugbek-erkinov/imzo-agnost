# @imzokit/core

## 0.2.1

### Patch Changes

- 16a01f5: - Every package README now shows real usage and its API, with working documentation links.
  - `imzokit mock-server --listen 0.0.0.0` so the fake e-imzo-server can run inside a container.
- Updated dependencies [16a01f5]
  - @imzokit/desktop@0.2.1
  - @imzokit/gost@0.2.1
  - @imzokit/mobile@0.2.1
  - @imzokit/protocol@0.2.1
  - @imzokit/transport@0.2.1

## 0.2.0

### Minor Changes

- 15c6933: Composables for every framework and ready-made backend endpoints.
  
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
- ec7e546: First release of ImzoKit, the successor of imzo-agnost: desktop E-IMZO, mobile ID-card and e-imzo-server in one typed SDK.

### Patch Changes

- Updated dependencies [15c6933]
- Updated dependencies [ec7e546]
  - @imzokit/gost@0.2.0
  - @imzokit/protocol@0.2.0
  - @imzokit/transport@0.2.0
  - @imzokit/desktop@0.2.0
  - @imzokit/mobile@0.2.0
