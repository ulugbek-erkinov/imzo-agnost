# @imzokit/react

React 19 hooks for E-IMZO: login with a desktop key or the ID card, signing, keys.

```sh
npm i @imzokit/react
```

## Usage

```tsx
import { ImzoProvider, keyRefId, keyRefLabel, useKeys, useLogin } from '@imzokit/react';

function Login() {
  const { keys } = useKeys(); // desktop E-IMZO keys
  const login = useLogin<{ user: { name: string } }>(); // challenge → sign → your backend
  if (login.result) return <p>Salom, {login.result.user.name}</p>;
  return (
    <>
      {keys.map((key) => (
        <button key={keyRefId(key)} onClick={() => login.run(key)}>{keyRefLabel(key)}</button>
      ))}
      <button onClick={() => login.run('mobile')}>E-IMZO ilovasi (ID-karta)</button>
      {login.prompt?.type === 'qr' && <div dangerouslySetInnerHTML={{ __html: login.prompt.svg }} />}
    </>
  );
}

export const App = () => (
  <ImzoProvider options={{ mobile: '/frontend/mobile' }}>
    <Login />
  </ImzoProvider>
);
```

## API

| | |
| --- | --- |
| `<ImzoProvider options store>` | Creates the store, finds E-IMZO on mount, unloads keys on unmount |
| `useImzo()` | `{ status, channel, desktop, version, keys, error }` |
| `useKeys()` | `{ keys, loading, refresh }`, loaded once desktop E-IMZO is ready |
| `useLogin<U>(endpoints?)` | `{ run(key | "mobile"), pending, error, result, prompt, event, reset }` |
| `useSign()` | `{ run(key, data, options?), pending, error, result, reset }` |
| `useMobileSign()` | `{ run({ auth: true } | { sign: data }), prompt, … }` |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/react) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/react) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/react)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/react](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/react)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
