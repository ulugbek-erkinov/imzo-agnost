# Angular frontend

Login with a desktop key or the E-IMZO app (QR / deeplink), then sign a document and have the
backend verify it. Uses `provideImzo`, `injectImzo`, `injectKeys`, `injectLogin`, `injectSign` from `@imzokit/angular`: standalone, signals, zoneless.

```sh
pnpm --filter @examples/frontend-angular dev     # http://localhost:5173 — add ?mock for demo mode
```

It expects a backend from [`examples/backend`](../../backend) on `http://127.0.0.1:3000`
(set `BACKEND_URL` to change it).
