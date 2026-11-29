---
title: "Sign on a phone with an ID card"
description: "Log in and sign with the E-IMZO ID-CARD app: a QR code on desktops, an eimzo:// deeplink on phones, status polling, and verification with /backend/mobile."
---

When the user has no E-IMZO on the computer, or is on a phone, they sign with their ID card in the E-IMZO ID-CARD app (Android and iOS).

<<< @/../snippets/code/mobileFront.ts [Browser]
<<< @/../snippets/code/mobileBack.ts [Backend]

## How it works
1. `/frontend/mobile/auth` (or `/sign`) returns `siteId`, `documentId` and, for login, `challange`.
2. ImzoKit hashes the challenge or the document bytes with OzDSt 1106 and builds `siteId + documentId + hash + CRC32`. It is byte-identical to the official JS, Flutter and Android samples.
3. Desktops show a QR code; phones get an `eimzo://sign?qc=...` link.
4. ImzoKit polls `/frontend/mobile/status` (2 = pending, 1 = done) and checks again right away when the user returns from the app.
5. Your backend calls `/backend/mobile/authenticate/ID` or `/backend/mobile/verify`.
::: warning
When signing, your backend must send exactly the bytes the phone hashed. Otherwise e-imzo-server answers `-99 Calculated digest ... does not match`.
:::

The `UPLOAD URL` must be exactly `https://your-domain/frontend/mobile/upload`; route it to e-imzo-server with Nginx or the ImzoKit proxy.
