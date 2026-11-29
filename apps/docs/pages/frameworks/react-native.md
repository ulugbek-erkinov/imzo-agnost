---
title: "React Native / Expo bilan E-IMZO"
description: "React Native va Expo ilovasida E-IMZO ID-CARD orqali kirish va imzolash: deeplink, kutish, Expo config plagini."
---

# React Native / Expo bilan E-IMZO

`useMobileSign` E-IMZO ID-CARD ilovasini deeplink orqali ochadi va imzo kelguncha kutadi. Natijada `documentId` qaytadi, uni backend tasdiqlaydi. Config plagin Android `<queries>` va iOS `LSApplicationQueriesSchemes` ni qoʻshadi.

```sh
npx expo install @imzokit/react-native
```

<<< @/../../../examples/mobile/expo/app.json [app.json]

<<< @/../../../examples/mobile/expo/App.tsx [App.tsx]

## Toʻliq misol

[`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo)
