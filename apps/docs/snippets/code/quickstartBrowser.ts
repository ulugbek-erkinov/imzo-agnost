import { createImzo } from '@imzokit/core';

const imzo = createImzo({
  // Desktop E-IMZO on this computer (v6 loads the API-KEY for your domain by itself)
  desktop: {},
  // ID-card on a phone, through your proxy to e-imzo-server
  mobile: '/frontend/mobile',
});

const state = await imzo.connect();
// state.channel: 'desktop' | 'mobile' | undefined
// state.desktop: 'ready' | 'not-installed' | 'permission-denied' | 'outdated' | ...

if (state.channel === 'desktop') {
  const [key] = await imzo.refreshKeys();          // PFX, YTKS, ID card, BAIK, CKC
  const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
  const { pkcs7 } = await imzo.sign(key, challenge);
  await fetch('/api/login', { method: 'POST', body: pkcs7 });
}
