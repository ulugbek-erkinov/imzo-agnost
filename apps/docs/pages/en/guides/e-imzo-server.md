---
title: "Deploying e-imzo-server"
description: "Run e-imzo-server with Docker Compose, nginx or Caddy and Redis: config.properties, the VPN key, separating /frontend from /backend, systemd and health checks."
---

# Deploying e-imzo-server

::: danger
e-imzo-server.jar, the VPN key and the truststores come from E-IMZO with your connection agreement; they are not public. Do not use unknown Docker images.
:::

## Try the whole stack now (Docker)

No E-IMZO, jar or VPN key: a fake e-imzo-server, the Express backend and nginx with the production routing rules. Then open `http://localhost:8080/?mock`.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
docker compose -f examples/server/docker-compose/compose.demo.yaml up --build
```

<<< @/../../../examples/server/docker-compose/compose.demo.yaml [compose.demo.yaml]

## You need

- Java 8 (e.g. Amazon Corretto 8); the server starts with `java -Dfile.encoding=UTF-8 -jar e-imzo-server.jar config.properties`.
- The VPN key and truststores (`keys/`).
- Redis for the mobile (ID card) flow and for two or more servers.
- Your domain, the same as in your API key and VPN key: `Host` is sent with it.

## Docker Compose

::: code-group
<<< @/../../../examples/server/docker-compose/compose.yaml [compose.yaml]
<<< @/../../../examples/server/docker-compose/config.properties.example{properties} [config.properties]
<<< @/../../../examples/server/docker-compose/.env.example{sh} [.env]
:::

## nginx: only the routes that must be public

Browsers see six `/frontend/*` routes. `/frontend/mobile/upload` is also called by the E-IMZO ID-card service, so it stays public. `/backend/*`, `/ping` and `/info` are closed from outside; only your app reaches them on the internal network.

<<< @/../../../examples/server/docker-compose/nginx.conf.template{nginx} [nginx.conf.template]

## Caddy (automatic TLS)

<<< @/../../../examples/server/caddy/Caddyfile{caddy} [Caddyfile]

## Without Docker: systemd

<<< @/../../../examples/server/systemd/e-imzo-server.service{ini} [e-imzo-server.service]

## Check it

From the machine your app runs on:

```sh
npx imzokit server http://e-imzo-server:8080 --host example.uz
```

<<< @/../snippets/code/health.ts

## Notes

- Do not mix test and production VPN keys, or you get `ocsp url is disallowed`.
- Two or more e-imzo-server instances must share one Redis (`cache.type=redis`).
- Status `-1` usually means the VPN is down. ImzoKit shows it as 503, never as "invalid signature".
- For development you do not need the jar: `npx imzokit mock-server`.
