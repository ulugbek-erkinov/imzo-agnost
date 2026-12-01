# @imzokit/svelte

Svelte stores for E-IMZO (Svelte 4/5, SvelteKit): login, signing, keys.

```sh
npm i @imzokit/svelte
```

## Usage

```svelte
<script lang="ts">
  import { imzoStore, keyRefId, keyRefLabel, keysStore, loginStore } from '@imzokit/svelte';

  const imzo = imzoStore({ mobile: '/frontend/mobile' });
  const keys = keysStore(imzo.store); // $keys
  const login = loginStore<{ user: { name: string } }>(imzo.store);
  const { prompt } = login; // $prompt: QR code or deeplink
  imzo.store.connect();
</script>

{#if $login.result}
  <p>Salom, {$login.result.user.name}</p>
{:else}
  {#each $keys as key (keyRefId(key))}
    <button onclick={() => login.run(key)}>{keyRefLabel(key)}</button>
  {/each}
  <button onclick={() => login.run('mobile')}>E-IMZO ilovasi (ID-karta)</button>
  {#if $prompt?.type === 'qr'}{@html $prompt.svg}{/if}
{/if}
```

## API

| | |
| --- | --- |
| `imzoStore(options)` | `$imzo` and `.store` |
| `keysStore(store)` | `$keys` and `.refresh()` |
| `loginStore<U>(store, endpoints?)` | `$login` (`pending`, `error`, `result`), `.run()`, `.prompt`, `.event` |
| `signStore(store)` / `mobileSignStore(store)` | The same shape |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/svelte) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/svelte) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/svelte)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/svelte](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/svelte)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
