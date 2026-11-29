# Python · Django backend

Implements the [ImzoKit example contract](../../README.md#the-contract): `/frontend/*` proxy,
`/api/auth/login`, `/api/auth/mobile`, `/api/documents/verify`, `/api/health`.

```sh
cp .env.example .env    # IMZO_SERVER_URL, IMZO_HOST (your registered domain), PORT
uv run --with-requirements requirements.txt python manage.py runserver 127.0.0.1:3000
```

Without E-IMZO, start the fake e-imzo-server first (`npx imzokit mock-server`) and open any
frontend example with `?mock`.

Files: signin/eimzo.py, signin/views.py, config/urls.py.
