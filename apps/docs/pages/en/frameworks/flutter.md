---
title: "E-IMZO with Flutter"
description: "Signing through the E-IMZO ID-CARD app from Flutter: the protocol, the deeplink and the backend."
---

# E-IMZO with Flutter

A Dart package is not out yet. The protocol is small: `/frontend/mobile/auth` through your backend proxy, the `eimzo://sign?qc=…` deeplink, then polling `/frontend/mobile/status`.

<<< @/../snippets/code/flutter.dart [lib/eimzo.dart]

Details: [ID card](/en/guides/mobile-id-card).
