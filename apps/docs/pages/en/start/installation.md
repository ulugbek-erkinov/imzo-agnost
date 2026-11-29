---
title: "Installation"
description: "Install ImzoKit: which package to use for React, Vue, Angular, Svelte, Web Components, React Native and Node.js. Node.js 22+ (26 LTS recommended)."
---

Requirements: a modern browser, Node.js 22 or newer (26 LTS recommended), and E-IMZO on the user's computer (for the desktop channel).

::: code-group
<<< @/../snippets/code/install-react.sh [React]
<<< @/../snippets/code/install-vue.sh [Vue]
<<< @/../snippets/code/install-angular.sh [Angular]
<<< @/../snippets/code/install-svelte.sh [Svelte]
<<< @/../snippets/code/install-elements.sh [HTML]
<<< @/../snippets/code/install-reactNative.sh [React Native]
<<< @/../snippets/code/install-server.sh [Backend]
:::

## Packages

| Package | Runs in | What it does |
| --- | --- | --- |
| `@imzokit/core` | Browser | Picks the channel; state, keys, signing |
| `@imzokit/desktop` | Browser, Electron | Talks to desktop E-IMZO |
| `@imzokit/mobile` | Browser, React Native | ID card: QR, deeplink, polling |
| `@imzokit/server` | Node, Bun, Deno | e-imzo-server client and /frontend proxy |
| `@imzokit/react · vue · angular · svelte` | Browser | Framework adapters |
| `@imzokit/elements` | Any HTML page | Web Components, one file for CDNs |
| `@imzokit/react-native` | React Native, Expo | Opens the E-IMZO ID-CARD app |
| `@imzokit/testing` | Vitest, Jest | Fake E-IMZO and e-imzo-server |
| `@imzokit/compat` | Browser | imzo-agnost 1.x API |
| `imzokit` | CLI | doctor, apidoc, server, migrate |
| `@imzokit/gost · protocol · transport` | Anywhere | OzDSt 1106, types, WebSocket |

Every package is ESM-only with `sideEffects: false`; the base packages have no dependencies. Releases are published from GitHub Actions with npm provenance.
