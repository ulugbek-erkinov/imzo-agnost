---
title: "Установка e-imzo-server"
description: "Запуск e-imzo-server с Docker Compose, nginx или Caddy и Redis: config.properties, VPN-ключ, разделение /frontend и /backend, systemd и проверка."
---

# Установка e-imzo-server

::: danger
e-imzo-server.jar, VPN-ключ и truststore выдаются E-IMZO по договору подключения и не являются публичными. Не используйте неизвестные Docker-образы.
:::

## Попробовать весь стек сейчас (Docker)

Без E-IMZO, jar и VPN-ключа: фиктивный e-imzo-server, бэкенд Express и nginx с теми же правилами маршрутизации, что и в продакшене. Затем откройте `http://localhost:8080/?mock`.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
docker compose -f examples/server/docker-compose/compose.demo.yaml up --build
```

<<< @/../../../examples/server/docker-compose/compose.demo.yaml [compose.demo.yaml]

## Что нужно

- Java 8 (например, Amazon Corretto 8); сервер запускается командой `java -Dfile.encoding=UTF-8 -jar e-imzo-server.jar config.properties`.
- VPN-ключ и truststore (`keys/`).
- Redis для мобильного сценария (ID-карта) и для двух и более серверов.
- Ваш домен — тот же, что в API-ключе и VPN-ключе: с ним передаётся `Host`.

## Docker Compose

::: code-group
<<< @/../../../examples/server/docker-compose/compose.yaml [compose.yaml]
<<< @/../../../examples/server/docker-compose/config.properties.example{properties} [config.properties]
<<< @/../../../examples/server/docker-compose/.env.example{sh} [.env]
:::

## nginx: открыты только нужные маршруты

Браузер видит шесть маршрутов `/frontend/*`. `/frontend/mobile/upload` также вызывает сервис E-IMZO ID-card, поэтому он остаётся публичным. `/backend/*`, `/ping` и `/info` закрыты снаружи: к ним обращается только ваше приложение по внутренней сети.

<<< @/../../../examples/server/docker-compose/nginx.conf.template{nginx} [nginx.conf.template]

## Caddy (TLS автоматически)

<<< @/../../../examples/server/caddy/Caddyfile{caddy} [Caddyfile]

## Без Docker: systemd

<<< @/../../../examples/server/systemd/e-imzo-server.service{ini} [e-imzo-server.service]

## Проверка

С машины, где работает приложение:

```sh
npx imzokit server http://e-imzo-server:8080 --host example.uz
```

<<< @/../snippets/code/health.ts

## Заметки

- Не смешивайте тестовые и боевые VPN-ключи, иначе будет `ocsp url is disallowed`.
- Два и более e-imzo-server должны использовать один Redis (`cache.type=redis`).
- Статус `-1` обычно означает, что VPN недоступен. ImzoKit показывает его как 503, а не как «неверная подпись».
- Для разработки jar не нужен: `npx imzokit mock-server`.
