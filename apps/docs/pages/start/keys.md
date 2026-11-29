---
title: "API-KEY, VPN kaliti va SiteID"
description: "E-IMZO dagi uchta kalit: API-KEY (brauzer → E-IMZO), VPN kaliti (e-imzo-server → vpn.e-imzo.uz) va SiteID (ID-karta mobil oqimi). Qaysi biri qachon kerak."
---
Bu uchtasi har xil narsa va ularning hech biri foydalanuvchining ERI kaliti emas.

| | API-KEY | VPN kaliti | SiteID |
| --- | --- | --- | --- |
| Nima | Domenga bogʻlangan satr | `*.key` fayl va paroli, truststore bilan | Axborot tizimining qisqa identifikatori |
| Nima uchun | Shu domendagi sahifaga mahalliy E-IMZO ni chaqirishga ruxsat beradi | e-imzo-server ga `vpn.e-imzo.uz` orqali sertifikat holati va vaqt tamgʻasini olishga ruxsat beradi | E-IMZO ID-CARD tizimiga PKCS#7 ni qaysi UPLOAD URL ga yuborishni aytadi |
| Qayerda | Brauzer → E-IMZO | e-imzo-server → VPN | Faqat mobil oqim |
| ImzoKit da | `connectDesktop({ apiKeys })`, faqat E-IMZO 6 dan eski versiyalarda yuboriladi | `config.properties` | `mobile.siteId` |

API-KEY va VPN kalitini NIC NT beradi. E-IMZO v6 sahifa domeni boʻyicha API-KEY ni oʻzi yuklaydi. `localhost` va `127.0.0.1` uchun ochiq test kalitlari ImzoKit ichida bor. Test domenlarida E-IMZO tray menyusidagi “Dasturchi rejimi” ni yoqing.
