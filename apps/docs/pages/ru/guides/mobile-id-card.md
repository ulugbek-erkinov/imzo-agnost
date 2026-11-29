---
title: "Подпись на телефоне с ID-картой"
description: "Вход и подпись через приложение E-IMZO ID-CARD: QR-код на компьютере, deeplink eimzo:// на телефоне, опрос статуса и проверка через /backend/mobile."
---

Если на компьютере нет E-IMZO или пользователь на телефоне, он подписывает ID-картой в приложении E-IMZO ID-CARD (Android и iOS).

<<< @/../snippets/code/mobileFront.ts [Браузер]
<<< @/../snippets/code/mobileBack.ts [Бэкенд]

## Как это работает
1. `/frontend/mobile/auth` (или `/sign`) возвращает `siteId`, `documentId` и для входа `challange`.
2. ImzoKit считает хеш OzDSt 1106 от challenge или байтов документа и собирает `siteId + documentId + хеш + CRC32`. Результат побайтно совпадает с официальными примерами на JS, Flutter и Android.
3. На компьютере показывается QR-код, на телефоне ссылка `eimzo://sign?qc=...`.
4. ImzoKit опрашивает `/frontend/mobile/status` (2 = ожидание, 1 = готово) и сразу проверяет, когда пользователь возвращается из приложения.
5. Бэкенд вызывает `/backend/mobile/authenticate/ID` или `/backend/mobile/verify`.
::: warning
При подписании бэкенд должен отправить ровно те байты, которые хешировал телефон. Иначе e-imzo-server вернёт `-99 Calculated digest ... does not match`.
:::

`UPLOAD URL` должен быть ровно `https://ваш-домен/frontend/mobile/upload`; направьте его на e-imzo-server через Nginx или прокси ImzoKit.
