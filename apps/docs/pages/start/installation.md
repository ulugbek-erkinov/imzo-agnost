---
title: "Oʻrnatish"
description: "ImzoKit paketlarini oʻrnatish: React, Vue, Angular, Svelte, Web Components, React Native va Node.js uchun qaysi paket kerak. Node.js 22+ (26 LTS tavsiya)."
---

Talablar: zamonaviy brauzer, Node.js 22 yoki yangiroq (26 LTS tavsiya etiladi), foydalanuvchi kompyuterida E-IMZO (kompyuter kanali uchun).

::: code-group
<<< @/../snippets/code/install-react.sh [React]
<<< @/../snippets/code/install-vue.sh [Vue]
<<< @/../snippets/code/install-angular.sh [Angular]
<<< @/../snippets/code/install-svelte.sh [Svelte]
<<< @/../snippets/code/install-elements.sh [HTML]
<<< @/../snippets/code/install-reactNative.sh [React Native]
<<< @/../snippets/code/install-server.sh [Backend]
:::

## Paketlar

| Paket | Qayerda ishlaydi | Vazifasi |
| --- | --- | --- |
| `@imzokit/core` | Browser | Kanalni tanlaydi, holat, kalitlar va imzolash |
| `@imzokit/desktop` | Browser, Electron | Kompyuterdagi E-IMZO bilan ishlash |
| `@imzokit/mobile` | Browser, React Native | ID-karta: QR, deeplink, kutish |
| `@imzokit/server` | Node, Bun, Deno | e-imzo-server mijozi va /frontend proksi |
| `@imzokit/react · vue · angular · svelte` | Browser | Framework adapterlari |
| `@imzokit/elements` | Any HTML page | Web Components, CDN uchun bitta fayl |
| `@imzokit/react-native` | React Native, Expo | E-IMZO ID-CARD ilovasini ochish |
| `@imzokit/testing` | Vitest, Jest | Soxta E-IMZO va e-imzo-server |
| `@imzokit/compat` | Browser | imzo-agnost 1.x API |
| `imzokit` | CLI | doctor, apidoc, server, migrate |
| `@imzokit/gost · protocol · transport` | Anywhere | OzDSt 1106, tiplar, WebSocket |

Barcha paketlar faqat ESM, `sideEffects: false`, asosiy paketlarda bogʻliqliklar yoʻq. npm ga GitHub Actions dan provenance bilan nashr qilinadi.
