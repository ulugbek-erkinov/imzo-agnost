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
