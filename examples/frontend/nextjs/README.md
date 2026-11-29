# Next.js (full stack) frontend

Login with a desktop key or the E-IMZO app (QR / deeplink), then sign a document and have the
backend verify it. Uses route handlers with `createImzoHandlers` and `createFrontendProxy` (lib/imzo.ts, app/api, app/frontend) and a client component with the React hooks (app/demo.tsx). No separate backend needed: set IMZO_SERVER_URL and IMZO_HOST.

```sh
pnpm --filter @examples/frontend-nextjs dev     # http://localhost:5173 — add ?mock for demo mode
```

It expects a backend from [`examples/backend`](../../backend) on `http://127.0.0.1:3000`
(set `BACKEND_URL` to change it).
