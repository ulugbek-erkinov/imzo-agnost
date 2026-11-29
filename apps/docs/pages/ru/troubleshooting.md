---
title: "Решение проблем"
description: "Частые ошибки E-IMZO и e-imzo-server: unable to decode base64, ocsp url is disallowed, статус -1, -99 digest does not match, порты Windows."
---
Начните с `npx imzokit doctor`: он проверяет Node.js, версию E-IMZO, плагины и ключи.

| Ошибка | Причина и решение |
| --- | --- |
| `unable to decode base64 string` | В Base64 есть недопустимый символ. Не копируйте значение из JSON вручную; ImzoKit сам кодирует Base64. |
| `ocsp url is disallowed` | Смешаны тестовый и промышленный комплекты: тестовый PFX проверяется только с тестовым VPN, промышленный — только с промышленным. |
| status `-1` | Не удалось проверить статус сертификата, обычно нет VPN. Это сбой инфраструктуры: проверьте `/ping` и повторите позже. |
| `-99 Calculated digest ... does not match` | Бэкенд отправил не те байты, что хешировал телефон (текст Base64, двойной Base64, другой documentId). |
| `MessageDigests are not the same` | Объединяемые подписи относятся к разным документам; достаточно одного пробела, BOM или другого перевода строки. |
| E-IMZO Windows da ishga tushmayapti | Может быть слишком узкий диапазон динамических TCP-портов: от администратора `netsh int ipv4 set dynamicport tcp start=1025 num=64510`. |
| PERMISSION_DENIED | Отказано в Chrome Local Network Access. Разрешите «Local network» в настройках сайта. |