---
title: "Hujjat va faylni imzolash"
description: "Matn, JSON yoki PDF faylni E-IMZO bilan imzolash (PKCS#7 attached yoki detached), vaqt tamgʻasini qoʻshish va backendda baytma-bayt tekshirish."
---

<<< @/../snippets/code/signFront.ts [Brauzer]
<<< @/../snippets/code/signBack.ts [Backend]
1. `sign()` baytlar, satr (UTF-8) yoki `Blob` qabul qiladi. Base64 ni ImzoKit oʻzi qiladi, shuning uchun “ikki marta Base64” xatosi boʻlmaydi.
2. `detached: true` faylning oʻzini PKCS#7 ichiga qoʻymaydi; tekshirishda `verifyDetached(data, pkcs7)` dan foydalaning.
3. Arxivlashdan oldin `timestamp()` bilan ishonchli vaqt tamgʻasini qoʻshing.
4. Backendda imzolangan baytlarni kutilgan hujjat bilan solishtiring.
