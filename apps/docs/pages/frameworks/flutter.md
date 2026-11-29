---
title: "Flutter bilan E-IMZO"
description: "Flutter ilovasida E-IMZO ID-CARD orqali imzolash: protokol, deeplink va backend."
---

# Flutter bilan E-IMZO

Dart paketi hali chiqmagan. Protokol oddiy: backend proksi orqali `/frontend/mobile/auth`, keyin `eimzo://sign?qc=…` deeplink, soʻng `/frontend/mobile/status` ni kutish.

<<< @/../snippets/code/flutter.dart [lib/eimzo.dart]

Batafsil: [ID-karta](/guides/mobile-id-card).
