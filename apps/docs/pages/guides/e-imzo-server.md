---
title: "e-imzo-server ni ishga tushirish"
description: "e-imzo-server ni Docker Compose, nginx yoki Caddy va Redis bilan ishga tushirish: config.properties, VPN kaliti, /frontend va /backend ni ajratish, systemd, tekshirish."
---

# e-imzo-server ni ishga tushirish

::: danger
e-imzo-server.jar, VPN kaliti va truststore fayllari E-IMZO bilan tuzilgan ulanish shartnomasi asosida beriladi. Ular ommaviy emas, shuning uchun nomaʼlum Docker obrazlaridan foydalanmang.
:::

## Hammasini hoziroq sinab koʻrish (Docker)

E-IMZO, jar va VPN kalitisiz: soxta e-imzo-server, Express backend va nginx (sanoatdagi bilan bir xil marshrut qoidalari). Keyin `http://localhost:8080/?mock` ni oching.

```sh
git clone https://github.com/ulugbek-erkinov/imzokit && cd imzokit
docker compose -f examples/server/docker-compose/compose.demo.yaml up --build
```

<<< @/../../../examples/server/docker-compose/compose.demo.yaml [compose.demo.yaml]

## Kerak boʻladi

- Java 8 (masalan, Amazon Corretto 8). Server `java -Dfile.encoding=UTF-8 -jar e-imzo-server.jar config.properties` bilan ishga tushadi.
- VPN kaliti va truststore lar (`keys/`).
- Redis: mobil (ID-karta) oqimi va ikki yoki undan ortiq server uchun.
- Domeningiz: u API kaliti va VPN kaliti bilan bir xil boʻlishi kerak, chunki `Host` sarlavhasi shu domen bilan yuboriladi.

## Docker Compose

::: code-group
<<< @/../../../examples/server/docker-compose/compose.yaml [compose.yaml]
<<< @/../../../examples/server/docker-compose/config.properties.example{properties} [config.properties]
<<< @/../../../examples/server/docker-compose/.env.example{sh} [.env]
:::

## nginx: faqat kerakli yoʻllar ochiq

Brauzer faqat oltita `/frontend/*` yoʻlini koʻradi. `/frontend/mobile/upload` ni E-IMZO ID-card servisi ham chaqiradi, shuning uchun u ochiq qolishi shart. `/backend/*`, `/ping` va `/info` tashqaridan yopiq: ularga faqat ilovangiz ichki tarmoq orqali murojaat qiladi.

<<< @/../../../examples/server/docker-compose/nginx.conf.template{nginx} [nginx.conf.template]

## Caddy (TLS avtomatik)

<<< @/../../../examples/server/caddy/Caddyfile{caddy} [Caddyfile]

## Docker siz: systemd

<<< @/../../../examples/server/systemd/e-imzo-server.service{ini} [e-imzo-server.service]

## Tekshirish

Ilova ishlayotgan mashinadan tekshiring:

```sh
npx imzokit server http://e-imzo-server:8080 --host example.uz
```

<<< @/../snippets/code/health.ts

## Eslatmalar

- Test va sanoat VPN kalitlarini aralashtirmang, aks holda `ocsp url is disallowed` xatosi chiqadi.
- Ikki va undan ortiq e-imzo-server bitta Redis ga ulanishi kerak (`cache.type=redis`).
- `-1` statusi odatda VPN uzilganini bildiradi. ImzoKit uni foydalanuvchiga "imzo notoʻgʻri" deb emas, 503 qilib koʻrsatadi.
- Ishlab chiqishda jar kerak emas: `npx imzokit mock-server`.
