# NestJS 12 backend

Implements the [ImzoKit example contract](../../README.md#the-contract): `/frontend/*` proxy,
`/api/auth/login`, `/api/auth/mobile`, `/api/documents/verify`, `/api/health`.

```sh
cp .env.example .env    # IMZO_SERVER_URL, IMZO_HOST (your registered domain), PORT
pnpm --filter @examples/backend-nestjs build && pnpm --filter @examples/backend-nestjs start
```

Without E-IMZO, start the fake e-imzo-server first (`npx imzokit mock-server`) and open any
frontend example with `?mock`.

Files: src/imzo.module.ts, src/imzo.controller.ts, src/main.ts.
