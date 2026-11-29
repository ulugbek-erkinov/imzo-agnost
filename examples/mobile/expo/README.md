# React Native / Expo

Login and signing through the **E-IMZO ID-CARD** app: `useMobileSign` from
`@imzokit/react-native` opens the app by deeplink and polls until it uploads the signature;
your backend then confirms it (`/api/auth/mobile`, or `ImzoServer.mobile.verify` for documents).

```sh
npm install
EXPO_PUBLIC_API_URL=https://your-site.uz npx expo run:android   # or run:ios
```

`app.json` enables the `@imzokit/react-native` config plugin, which lets the app detect and open
E-IMZO (Android `<queries>` for `uz.yt.idcard.eimzo` and `eimzo://`, iOS
`LSApplicationQueriesSchemes`). This folder is not part of the pnpm workspace because the React
Native toolchain is large; it installs on its own with npm.
