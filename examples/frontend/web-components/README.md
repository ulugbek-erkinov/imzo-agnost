# Web Components frontend

Login with a desktop key or the E-IMZO app (QR / deeplink), then sign a document and have the
backend verify it. Uses `<imzo-status>`, `<imzo-key-picker>`, `<imzo-sign-button>`, `<imzo-mobile-qr>` from one CDN script tag, plus `ImzoKit.createLogin`. In your site you need only index.html; vite.config.ts exists to use the local build inside this repo.

```sh
pnpm --filter @examples/frontend-web-components dev     # http://localhost:5173 — add ?mock for demo mode
```

It expects a backend from [`examples/backend`](../../backend) on `http://127.0.0.1:3000`
(set `BACKEND_URL` to change it).
