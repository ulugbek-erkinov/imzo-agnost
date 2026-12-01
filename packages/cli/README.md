# imzokit

ImzoKit CLI: check E-IMZO and e-imzo-server, run a fake e-imzo-server, migrate from imzo-agnost.

```sh
npm i imzokit
```

## Usage

```sh
npx imzokit doctor                       # is E-IMZO running? which plugins and keys?
npx imzokit apidoc                       # the E-IMZO API on this computer
npx imzokit server http://e-imzo-server:8080 --host example.uz   # VPN, version, health
npx imzokit mock-server --port 8080      # fake e-imzo-server for development and tests
npx imzokit migrate ./src --write        # imzo-agnost 1.x → @imzokit/compat
```

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/guides/testing) · [English](https://ulugbek-erkinov.github.io/imzokit/en/guides/testing) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/guides/testing)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/cli](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/cli)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
