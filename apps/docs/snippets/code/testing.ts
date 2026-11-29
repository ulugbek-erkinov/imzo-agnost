import { fixtures, mockEimzo, mockEimzoServer, readMockPkcs7 } from '@imzokit/testing';
import { createImzo } from '@imzokit/core';
import { expect, it } from 'vitest';

it('signs with the first key', async () => {
  const imzo = createImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
  await imzo.connect();
  const [key] = await imzo.refreshKeys();
  const { pkcs7 } = await imzo.sign(key, 'hello');
  expect(new TextDecoder().decode(readMockPkcs7(pkcs7).data)).toBe('hello');
});

// e-imzo-server without a server: pass server.fetch to @imzokit/mobile, or wrap it for @imzokit/server
const server = mockEimzoServer({ statuses: { '/backend/auth': -1 } }); // simulate a VPN outage
