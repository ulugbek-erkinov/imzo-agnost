---
title: "Telefonda ID-karta bilan imzolash"
description: "E-IMZO ID-CARD ilovasi orqali kirish va imzolash: kompyuterda QR kod, telefonda eimzo:// deeplink, holatni kuzatish va /backend/mobile orqali tekshirish."
---

Foydalanuvchi kompyuterida E-IMZO boʻlmasa yoki telefonda boʻlsa, ID-karta va E-IMZO ID-CARD ilovasi (Android va iOS) ishlatiladi.

<<< @/../snippets/code/mobileFront.ts [Brauzer]
<<< @/../snippets/code/mobileBack.ts [Backend]

## Qanday ishlaydi
1. `/frontend/mobile/auth` (yoki `/sign`) `siteId`, `documentId` va kirish uchun `challange` qaytaradi.
2. ImzoKit challenge yoki hujjat baytlarining OzDSt 1106 xeshini hisoblaydi va `siteId + documentId + xesh + CRC32` kodini yasaydi. Bu rasmiy JS, Flutter va Android namunalari bilan baytma-bayt bir xil.
3. Kompyuterda QR kod, telefonda `eimzo://sign?qc=...` havolasi koʻrsatiladi.
4. ImzoKit `/frontend/mobile/status` ni soʻraydi (2 = kutilmoqda, 1 = tayyor). Foydalanuvchi ilovadan qaytganda darhol tekshiradi.
5. Backend `/backend/mobile/authenticate/ID` yoki `/backend/mobile/verify` ni chaqiradi.
::: warning
Imzolashda backend telefon xeshlagan baytlarning aynan oʻzini yuborishi kerak. Aks holda `-99 Calculated digest ... does not match` xatosi chiqadi.
:::

`UPLOAD URL` aniq `https://sizning-domen/frontend/mobile/upload` boʻlishi shart: uni Nginx yoki ImzoKit proksisi orqali e-imzo-server ga yoʻnaltiring.
