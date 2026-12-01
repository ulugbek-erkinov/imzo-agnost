# Nuxt (full stack)

Login with a desktop key or the E-IMZO app (QR / deeplink), then sign a document and verify it,
all in one Nuxt 4 app:

- `app/plugins/imzokit.client.ts`: `createImzoPlugin` (E-IMZO lives in the browser, so client-only)
- `app/components/ImzoDemo.vue`: `useImzo`, `useKeys`, `useLogin`, `useSign` from `@imzokit/vue`
- `server/routes/frontend/[...path].ts`: the `/frontend/*` proxy to e-imzo-server
- `server/api/**`: login, mobile login, document verification and health via `createImzoHandlers`

```sh
cp .env.example .env              # IMZO_SERVER_URL, IMZO_HOST (your registered domain)
pnpm --filter @examples/frontend-nuxt dev     # http://localhost:3000 — add ?mock for demo mode
```

Without E-IMZO, run `npx imzokit mock-server` and set `IMZO_SERVER_URL=http://127.0.0.1:8080`.
