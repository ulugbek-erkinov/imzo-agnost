# Java · Spring Boot 4 backend

Implements the [ImzoKit example contract](../../README.md#the-contract): `/frontend/*` proxy,
`/api/auth/login`, `/api/auth/mobile`, `/api/documents/verify`, `/api/health`.

```sh
cp .env.example .env    # IMZO_SERVER_URL, IMZO_HOST (your registered domain), PORT
mvn spring-boot:run
```

Without E-IMZO, start the fake e-imzo-server first (`npx imzokit mock-server`) and open any
frontend example with `?mock`.

Files: EimzoServer.java (client + endpoint logic), EimzoController.java. Note: the JDK HTTP client needs -Djdk.httpclient.allowRestrictedHeaders=host to send Host.
