# @imzokit/react-native

E-IMZO for React Native and Expo: sign with the E-IMZO ID-CARD app by deeplink.

```sh
npm i @imzokit/react-native
```

## Usage

```tsx
import { useMobileSign } from '@imzokit/react-native'; // + "plugins": ["@imzokit/react-native"] in app.json

export function Login() {
  const mobile = useMobileSign({ endpoints: 'https://your-site.uz/frontend/mobile' });
  const login = async () => {
    const { documentId } = await mobile.run({ auth: true }); // opens the E-IMZO ID-CARD app
    await fetch('https://your-site.uz/api/auth/mobile', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ documentId }),
    });
  };
  return <Button title="E-IMZO bilan kirish" onPress={login} disabled={mobile.pending} />;
}
```

## API

| | |
| --- | --- |
| `useMobileSign({ endpoints })` | Opens E-IMZO by deeplink, polls until it uploads, returns `{ documentId }` |
| `app.json` plugin | `"plugins": ["@imzokit/react-native"]` adds Android `<queries>` and iOS `LSApplicationQueriesSchemes` |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/react-native) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/react-native) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/react-native)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/react-native](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/react-native)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
