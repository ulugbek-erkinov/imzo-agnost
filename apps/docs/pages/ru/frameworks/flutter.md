---
title: "E-IMZO во Flutter"
description: "Подпись через приложение E-IMZO ID-CARD во Flutter: протокол, deeplink и бэкенд."
---

# E-IMZO во Flutter

Пакет Dart ещё не вышел. Протокол простой: `/frontend/mobile/auth` через прокси бэкенда, deeplink `eimzo://sign?qc=…`, затем ожидание `/frontend/mobile/status`.

<<< @/../snippets/code/flutter.dart [lib/eimzo.dart]

Подробнее: [ID-карта](/ru/guides/mobile-id-card).
