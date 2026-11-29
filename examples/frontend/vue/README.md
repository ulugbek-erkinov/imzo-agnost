# Vue frontend

Login with a desktop key or the E-IMZO app (QR / deeplink), then sign a document and have the
backend verify it. Uses `createImzoPlugin`, `useImzo`, `useKeys`, `useLogin`, `useSign` from `@imzokit/vue`.

```sh
pnpm --filter @examples/frontend-vue dev     # http://localhost:5173 — add ?mock for demo mode
```

It expects a backend from [`examples/backend`](../../backend) on `http://127.0.0.1:3000`
(set `BACKEND_URL` to change it).
