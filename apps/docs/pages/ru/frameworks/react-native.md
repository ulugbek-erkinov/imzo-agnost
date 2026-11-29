---
title: "E-IMZO в React Native / Expo"
description: "Вход и подпись через приложение E-IMZO ID-CARD из React Native и Expo: deeplink, ожидание и config-плагин Expo."
---

# E-IMZO в React Native / Expo

`useMobileSign` открывает приложение E-IMZO ID-CARD по deeplink и ждёт подпись, возвращая `documentId`, который подтверждает бэкенд. Config-плагин добавляет Android `<queries>` и iOS `LSApplicationQueriesSchemes`.

```sh
npx expo install @imzokit/react-native
```

<<< @/../../../examples/mobile/expo/app.json [app.json]

<<< @/../../../examples/mobile/expo/App.tsx [App.tsx]

## Полный пример

[`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo)
