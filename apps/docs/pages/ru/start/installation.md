---
title: "Установка"
description: "Установка ImzoKit: какой пакет нужен для React, Vue, Angular, Svelte, Web Components, React Native и Node.js. Node.js 22+ (рекомендуется 26 LTS)."
---

Требования: современный браузер, Node.js 22 или новее (рекомендуется 26 LTS), E-IMZO на компьютере пользователя (для канала компьютера).

::: code-group
<<< @/../snippets/code/install-react.sh [React]
<<< @/../snippets/code/install-vue.sh [Vue]
<<< @/../snippets/code/install-angular.sh [Angular]
<<< @/../snippets/code/install-svelte.sh [Svelte]
<<< @/../snippets/code/install-elements.sh [HTML]
<<< @/../snippets/code/install-reactNative.sh [React Native]
<<< @/../snippets/code/install-server.sh [Бэкенд]
:::

## Пакеты

| Пакет | Где работает | Что делает |
| --- | --- | --- |
| `@imzokit/core` | Browser | Выбирает канал; состояние, ключи, подпись |
| `@imzokit/desktop` | Browser, Electron | Работа с E-IMZO на компьютере |
| `@imzokit/mobile` | Browser, React Native | ID-карта: QR, deeplink, опрос |
| `@imzokit/server` | Node, Bun, Deno | Клиент e-imzo-server и прокси /frontend |
| `@imzokit/react · vue · angular · svelte` | Browser | Адаптеры фреймворков |
| `@imzokit/elements` | Any HTML page | Web Components, один файл для CDN |
| `@imzokit/react-native` | React Native, Expo | Открывает приложение E-IMZO ID-CARD |
| `@imzokit/testing` | Vitest, Jest | Поддельные E-IMZO и e-imzo-server |
| `@imzokit/compat` | Browser | API imzo-agnost 1.x |
| `imzokit` | CLI | doctor, apidoc, server, migrate |
| `@imzokit/gost · protocol · transport` | Anywhere | OzDSt 1106, типы, WebSocket |

Все пакеты только ESM, `sideEffects: false`, у базовых пакетов нет зависимостей. Публикация из GitHub Actions с npm provenance.
