# Running e-imzo-server

e-imzo-server is the official verification service from E-IMZO. You get `e-imzo-server.jar`, the
VPN key and the truststores with your connection agreement; they are not public.

- [`docker-compose`](docker-compose): e-imzo-server (Java 8), Redis, nginx and your app.
  `nginx.conf.template` exposes only the browser routes of `/frontend/*` and hides `/backend/*`,
  `/ping` and `/info`.
- [`caddy`](caddy): the same rules for Caddy, with automatic TLS.
- [`systemd`](systemd): e-imzo-server as a hardened service without Docker.

Check it from your app's machine: `npx imzokit server http://e-imzo-server:8080 --host example.uz`.
For development without the jar, run `npx imzokit mock-server`.
