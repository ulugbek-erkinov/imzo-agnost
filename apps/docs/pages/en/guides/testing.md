---
title: "Testing"
description: "Test without E-IMZO or e-imzo-server: the fake E-IMZO (11 plugins) and fake e-imzo-server in @imzokit/testing, including simulated VPN outages."
---

<<< @/../snippets/code/testing.ts [login.test.ts]

For manual testing without hardware, use the ID-card emulator in the E-IMZO tray menu: "Development → ID card emulator" → `wss://test.e-imzo.uz/idcard-emulator`.

## Demo mode and mock-server

Click through every flow without E-IMZO, a VPN or an API key:

```sh
npx imzokit mock-server        # fake e-imzo-server on 127.0.0.1:8080, accepts every signature
```

Start your backend with `IMZO_SERVER_URL=http://127.0.0.1:8080` and open the frontend with `?mock`: it signs with a fake key and the mobile QR flow completes in a few seconds. The mock-server works with backends in any language (Python, PHP, Go, Java) and logs a warning when a `/backend/*` call lacks `Host` or `X-Real-IP`.

The example tests use exactly this: [`examples/e2e`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/e2e).
