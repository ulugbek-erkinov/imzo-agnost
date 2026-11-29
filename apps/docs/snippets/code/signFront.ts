import { connectDesktop } from '@imzokit/desktop';

const client = await connectDesktop();
const [key] = await client.keys.all({ kinds: ['pfx', 'idcard'] });

// Keep the key in the page's KeyRing: E-IMZO remembers the password (6 h if the user ticks the box)
const handle = await client.ring.get(key);

const file = document.querySelector('input[type=file]').files[0];
const { pkcs7 } = await handle.sign(file);            // Blob, Uint8Array or string; Base64 is handled
const form = new FormData();
form.append('file', file);
form.append('pkcs7', pkcs7);
await fetch('/api/documents', { method: 'POST', body: form });
