---
title: "Muammolarni hal qilish"
description: "E-IMZO va e-imzo-server dagi keng tarqalgan xatolar: unable to decode base64, ocsp url is disallowed, status -1, -99 digest does not match, Windows portlari."
---
Avval `npx imzokit doctor` ni ishga tushiring: u Node.js, E-IMZO versiyasi, plaginlar va kalitlarni tekshiradi.

| Xato | Sabab va yechim |
| --- | --- |
| `unable to decode base64 string` | Base64 da notoʻgʻri belgi bor. Qiymatni JSON dan qoʻlda nusxalamang; ImzoKit Base64 ni oʻzi qiladi. |
| `ocsp url is disallowed` | Test va sanoat komplektlari aralashgan: test PFX faqat test VPN bilan, sanoat PFX faqat sanoat VPN bilan tekshiriladi. |
| status `-1` | Sertifikat holati tekshirilmadi, odatda VPN uzilgan. Bu infratuzilma xatosi: `/ping` ni tekshiring va keyinroq qayta urining. |
| `-99 Calculated digest ... does not match` | Backend telefon xeshlagan baytlardan boshqasini yubordi (Base64 matn, ikki marta Base64, boshqa documentId). |
| `MessageDigests are not the same` | Birlashtirilayotgan imzolar turli hujjatlarga tegishli: bitta boʻsh joy, BOM yoki qator oxiri ham farq qiladi. |
| E-IMZO Windows da ishga tushmayapti | Dinamik TCP portlar diapazoni tor boʻlishi mumkin: administrator sifatida `netsh int ipv4 set dynamicport tcp start=1025 num=64510`. |
| PERMISSION_DENIED | Chrome Local Network Access rad etilgan. Sayt sozlamalarida “Local network” ga ruxsat bering. |