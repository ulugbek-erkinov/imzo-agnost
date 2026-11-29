---
title: "Ошибки и коды статуса"
description: "Коды ImzoError и статусы e-imzo-server (-1, -10, -20, -99...): что они значат и как их обрабатывать."
---

Любая ошибка — это `ImzoError` со стабильным полем `code`.

| code | Значение |
| --- | --- |
| `NOT_RUNNING` | E-IMZO не установлен или не запущен |
| `PERMISSION_DENIED` | Браузер заблокировал 127.0.0.1 (Local Network Access) |
| `OUTDATED` | Версия E-IMZO ниже требуемой |
| `API_KEY_REJECTED` | API-KEY для домена не принят |
| `PLUGIN_UNAVAILABLE` | В этом E-IMZO нет плагина или метода |
| `EIMZO_FAILED` | E-IMZO вернул `success: false`; текст в `reason` |
| `TIMEOUT` | Истекло время ожидания |
| `ABORTED` | Отменено через AbortSignal |
| `NETWORK` | Ошибка HTTP-запроса к e-imzo-server или прокси |
| `SERVER_STATUS` | e-imzo-server вернул статус ошибки (в `status`) |
| `MOBILE_EXPIRED` | Телефон не подписал вовремя |
| `DOCUMENT_MISMATCH` | Подписи относятся к разным документам |
| `BACKEND_IN_BROWSER` | `@imzokit/server` импортирован в браузерный код |

## Коды статуса e-imzo-server

Никогда не показывайте статус `infrastructure` пользователю как неверную подпись.

<!--@include: @/../snippets/status-tables.md-->
