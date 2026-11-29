---
title: "E-IMZO with React Native / Expo"
description: "Login and signing through the E-IMZO ID-CARD app from React Native and Expo: deeplink, polling and an Expo config plugin."
---

# E-IMZO with React Native / Expo

`useMobileSign` opens the E-IMZO ID-CARD app by deeplink and polls until it uploads the signature, returning a `documentId` that your backend confirms. The config plugin adds Android `<queries>` and iOS `LSApplicationQueriesSchemes`.

```sh
npx expo install @imzokit/react-native
```

<<< @/../../../examples/mobile/expo/app.json [app.json]

<<< @/../../../examples/mobile/expo/App.tsx [App.tsx]

## Full example

[`examples/mobile/expo`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/mobile/expo)
