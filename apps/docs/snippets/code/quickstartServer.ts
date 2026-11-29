import { createImzoServer } from '@imzokit/server';

const eimzo = createImzoServer({
  baseUrl: 'http://e-imzo-server:8080', // private network only
  host: 'example.uz',                   // your domain, sent as Host
});

// POST /api/login with the PKCS#7 in the body
export async function login(pkcs7: string, userIp: string) {
  const result = await eimzo.auth(pkcs7, { userIp });
  if (result.kind === 'ok') return result.subject;          // CN, PINFL, serial number...
  if (result.kind === 'rejected') throw new Error(result.message);  // bad signature, expired...
  throw new Error('E-IMZO check unavailable, try again');   // 'infrastructure': VPN down
}
