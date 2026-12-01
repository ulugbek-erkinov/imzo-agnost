# @imzokit/elements

E-IMZO Web Components: <imzo-status>, <imzo-key-picker>, <imzo-sign-button>, <imzo-mobile-qr>. One script tag, no build.

```sh
npm i @imzokit/elements
```

## Usage

```html
<script src="https://cdn.jsdelivr.net/npm/@imzokit/elements@0/dist/imzokit.iife.js"></script>

<imzo-status lang="uz"></imzo-status>
<imzo-key-picker id="keys"></imzo-key-picker>
<imzo-sign-button for="keys" data="Hujjat matni"></imzo-sign-button>
<imzo-mobile-qr></imzo-mobile-qr>

<script type="module">
  ImzoKit.configureImzo({ mobile: '/frontend/mobile' });
  document.querySelector('imzo-sign-button')
    .addEventListener('imzo-signed', (e) => fetch('/api/documents/verify', { /* e.detail.pkcs7 */ }));
</script>
```

## API

| | |
| --- | --- |
| `<imzo-status>` | Tells the user what to do: install, allow, update E-IMZO |
| `<imzo-key-picker>` | Lists keys; `.value` is the chosen key |
| `<imzo-sign-button for data>` | Signs; fires `imzo-signed` / `imzo-error` |
| `<imzo-mobile-qr>` | QR code or deeplink; `await el.start()` returns the `documentId` |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/web-components) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/web-components) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/web-components)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/elements](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/elements)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
