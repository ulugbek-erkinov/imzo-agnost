<script lang="ts">
  import { describeStatus, type LoginReply, type VerifyReply, verifyDocument } from '@examples/shared/api';
  import { MOCK } from '@examples/shared/imzo';
  import { keyRefId, keyRefLabel } from '@imzokit/svelte';
  import { imzo, keys, login, sign } from './imzo.ts';

  const { prompt } = login; // `$prompt`: QR code or deeplink for the E-IMZO app

  let chosen = $state<string>();
  const key = $derived($keys.find((k) => keyRefId(k) === chosen) ?? $keys[0]);
  const desktop = $derived($imzo.channel === 'desktop');

  let text = $state('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
  let verified = $state<VerifyReply>();
  let error = $state<string>();

  async function signAndVerify() {
    if (!key) return;
    error = undefined;
    try {
      const { pkcs7 } = await sign.run(key, text);
      verified = await verifyDocument(text, pkcs7); // the backend timestamps and verifies
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }
</script>

<h1>ImzoKit · Svelte</h1>
<p class="status">
  {describeStatus($imzo)}
  {#if MOCK}<span class="badge">demo</span>{/if}
</p>

<section>
  <h2>1. Kirish</h2>
  {#if desktop}
    <select aria-label="Kalit" value={key ? keyRefId(key) : ''} onchange={(e) => (chosen = e.currentTarget.value)}>
      {#each $keys as k (keyRefId(k))}
        <option value={keyRefId(k)}>{keyRefLabel(k)}</option>
      {/each}
    </select>
  {/if}
  <p class="row">
    {#if desktop}
      <button type="button" disabled={$login.pending || !key} onclick={() => key && login.run(key).catch(() => {})}>
        Kalit bilan kirish
      </button>
    {/if}
    <button type="button" class="secondary" disabled={$login.pending} onclick={() => login.run('mobile').catch(() => {})}>
      E-IMZO ilovasi (ID-karta)
    </button>
  </p>
  {#if $prompt?.type === 'qr'}
    <!-- The SVG is generated locally by @imzokit/mobile, not taken from the network. -->
    <div class="qr">{@html $prompt.svg}<p>E-IMZO ilovasida QR kodni skanerlang</p></div>
  {:else if $prompt?.type === 'deeplink'}
    <a href={$prompt.url}>E-IMZO ilovasini ochish</a>
  {/if}
  {#if $login.result}
    {@const user = $login.result.user}
    <p class="ok">Kirdingiz ✓</p>
    <dl>
      <dt>F.I.Sh.</dt><dd>{user.name}</dd>
      <dt>JShShIR</dt><dd>{user.pinfl ?? '—'}</dd>
      <dt>STIR</dt><dd>{user.tin ?? '—'}</dd>
    </dl>
  {/if}
  {#if $login.error}<p class="error">{$login.error.message}</p>{/if}
</section>

<section>
  <h2>2. Hujjat imzolash</h2>
  <textarea bind:value={text}></textarea>
  <button type="button" disabled={$sign.pending || !key} onclick={signAndVerify}>Imzolash va tekshirish</button>
  {#each verified?.signers ?? [] as s (s.serialNumber)}
    <p class="ok">✓ {s.name} imzoladi ({s.signingTime}), sertifikat {s.serialNumber}</p>
  {/each}
  {#if error}<p class="error">{error}</p>{/if}
</section>
