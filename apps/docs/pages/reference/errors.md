---
title: "Xatolar va status kodlari"
description: "ImzoError kodlari va e-imzo-server status kodlari (-1, -10, -20, -99...): nimani anglatadi va qanday hal qilinadi."
---

Har bir xato `ImzoError` boʻlib, `code` maydoni barqaror.

| code | Maʼnosi |
| --- | --- |
| `NOT_RUNNING` | E-IMZO ishlamayapti yoki oʻrnatilmagan |
| `PERMISSION_DENIED` | Brauzer 127.0.0.1 ga ulanishni blokladi (Local Network Access) |
| `OUTDATED` | E-IMZO versiyasi talab qilingandan eski |
| `API_KEY_REJECTED` | Domen uchun API-KEY qabul qilinmadi |
| `PLUGIN_UNAVAILABLE` | Bu E-IMZO da plagin yoki metod yoʻq |
| `EIMZO_FAILED` | E-IMZO `success: false` qaytardi; asl matn `reason` da |
| `TIMEOUT` | Vaqt tugadi |
| `ABORTED` | AbortSignal bilan bekor qilindi |
| `NETWORK` | e-imzo-server yoki proksiga HTTP soʻrov muvaffaqiyatsiz |
| `SERVER_STATUS` | e-imzo-server muvaffaqiyatsiz status qaytardi (`status` da) |
| `MOBILE_EXPIRED` | Telefon belgilangan vaqtda imzolamadi |
| `DOCUMENT_MISMATCH` | Imzolar turli hujjatlarga tegishli |
| `BACKEND_IN_BROWSER` | `@imzokit/server` brauzerga import qilindi |

## e-imzo-server status kodlari

`infrastructure` hech qachon foydalanuvchiga “imzo notoʻgʻri” deb koʻrsatilmasligi kerak.

<!--@include: @/../snippets/status-tables.md-->
