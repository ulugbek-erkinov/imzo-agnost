# PHP · plain PHP and Laravel backend

Implements the [ImzoKit example contract](../../README.md#the-contract): `/frontend/*` proxy,
`/api/auth/login`, `/api/auth/mobile`, `/api/documents/verify`, `/api/health`.

```sh
cp .env.example .env    # IMZO_SERVER_URL, IMZO_HOST (your registered domain), PORT
php -S 127.0.0.1:3000 public/index.php
```

Without E-IMZO, start the fake e-imzo-server first (`npx imzokit mock-server`) and open any
frontend example with `?mock`.

Files: src/EimzoServer.php (framework-neutral), public/index.php; laravel/ holds a drop-in controller, routes, config and service provider that use the same class.
