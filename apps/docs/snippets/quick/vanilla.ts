import { autoLoadKeys, createImzo, createLogin } from '@imzokit/core';

const qrBox = document.querySelector('#qr') as HTMLElement;
const store = createImzo({ mobile: '/frontend/mobile' });
const login = createLogin<{ user: { name: string } }>(store);
autoLoadKeys(store); // keys appear in store.getSnapshot().keys
await store.connect();

const [key] = store.getSnapshot().keys;
const { user } = key
  ? await login(key) // desktop E-IMZO
  : await login('mobile', { onEvent: (e) => e.type === 'qr' && (qrBox.innerHTML = e.svg) }); // phone
console.log(`Salom, ${user.name}`);
