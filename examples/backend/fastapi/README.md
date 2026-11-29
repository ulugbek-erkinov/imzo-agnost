# Python · FastAPI backend

Implements the [ImzoKit example contract](../../README.md#the-contract): `/frontend/*` proxy,
`/api/auth/login`, `/api/auth/mobile`, `/api/documents/verify`, `/api/health`.

```sh
cp .env.example .env    # IMZO_SERVER_URL, IMZO_HOST (your registered domain), PORT
uv run --with-requirements requirements.txt python main.py
# or: pip install -r requirements.txt && python main.py
```

Without E-IMZO, start the fake e-imzo-server first (`npx imzokit mock-server`) and open any
frontend example with `?mock`.

Files: eimzo.py (client + endpoint logic), main.py (routes).
