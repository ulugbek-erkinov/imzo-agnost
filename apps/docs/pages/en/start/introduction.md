---
title: "What is ImzoKit?"
description: "ImzoKit is an open-source TypeScript SDK that connects the E-IMZO electronic digital signature to web, mobile and backend apps. Learn which channel to use when."
---
ImzoKit is an open-source SDK for E-IMZO, the electronic digital signature (ERI, ЭЦП) used in Uzbekistan. It wraps the official software and never redistributes it: signatures are made inside E-IMZO, an ID card or a token, and verified by e-imzo-server.

## Five channels

| Channel | Where the key is | How it signs | Package |
| --- | --- | --- | --- |
| Desktop browser | PFX, YTKS, ID card, BAIK, CKC | Browser → `wss://127.0.0.1:64443` → E-IMZO app | `@imzokit/desktop` |
| Phone browser | ID card over NFC | QR code or `eimzo://` link → E-IMZO ID-CARD app | `@imzokit/mobile` |
| Mobile app | ID card | React Native or Flutter → deeplink | `@imzokit/react-native` |
| Desktop app (Electron) | Same as desktop | Node.js → local WebSocket | `@imzokit/desktop` |
| Backend | VPN key on e-imzo-server | REST → e-imzo-server | `@imzokit/server` |

Every channel ends the same way: the PKCS#7 reaches your backend and is verified there through e-imzo-server.

## Unofficial

ImzoKit is an independent project, not affiliated with the Scientific Information Center of New Technologies (the E-IMZO developer). Get e-imzo-server only from the developer's official channel.
