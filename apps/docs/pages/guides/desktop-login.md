---
title: "E-IMZO bilan kirish (kompyuter)"
description: "Foydalanuvchini ERI orqali tizimga kiritish: challenge olish, E-IMZO da imzolash va /backend/auth orqali tekshirish. PFX, ID-karta, BAIK va CKC uchun."
---

Oqim: server challenge beradi → foydalanuvchi uni E-IMZO da imzolaydi → backend `/backend/auth` orqali tekshiradi va sessiya ochadi.

<<< @/../snippets/code/desktopLoginFront.ts [Brauzer]
<<< @/../snippets/code/quickstartServer.ts [Backend]

::: warning
`/frontend/challenge` javobini hech qachon keshlamang. ImzoKit proksisi `Cache-Control: no-store` qoʻyadi.
:::

`await using` bloki tugaganda kalit E-IMZO dan chiqariladi (`unload_key`). Bir sahifada qayta-qayta imzolash uchun `client.ring.get(key)` dan foydalaning: E-IMZO parolni eslab qoladi (foydalanuvchi belgilasa 6 soat, aks holda 1 daqiqa).
