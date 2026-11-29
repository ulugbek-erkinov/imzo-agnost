import { toBase64, utf8 } from '@imzokit/gost';
import { describe, expect, it } from 'vitest';
import { fixtures, mockEimzo, mockEimzoServer, mockPkcs7, readMockPkcs7 } from '../src/index.ts';

describe('mockEimzo', () => {
  it('answers version, lists keys, loads and unloads them', async () => {
    const eimzo = mockEimzo({ pfx: [fixtures.pfx.valid] });
    expect(await eimzo.send({ name: 'version' })).toMatchObject({
      success: true,
      major: '6',
      minor: '3',
    });
    const { keyId } = (await eimzo.send({
      plugin: 'pfx',
      name: 'load_key',
      arguments: [
        fixtures.pfx.valid.disk,
        'DSKEYS',
        fixtures.pfx.valid.name,
        fixtures.pfx.valid.alias,
      ],
    })) as unknown as { keyId: string };
    expect(eimzo.loadedKeys.has(keyId)).toBe(true);
    await eimzo.send({ plugin: 'pfx', name: 'unload_key', arguments: [keyId] });
    expect(eimzo.loadedKeys.size).toBe(0);
  });

  it('refuses unknown methods and signing with unknown keys', async () => {
    const eimzo = mockEimzo();
    expect((await eimzo.send({ plugin: 'nope', name: 'x' })).success).toBe(false);
    expect(
      (await eimzo.send({ plugin: 'pkcs7', name: 'create_pkcs7', arguments: ['', 'ghost', 'no'] }))
        .success,
    ).toBe(false);
  });

  it('round-trips mock PKCS#7', () => {
    const decoded = readMockPkcs7(mockPkcs7('idcard', toBase64(utf8('x')), true));
    expect(decoded).toMatchObject({ signerId: 'idcard', detached: true });
  });
});

describe('mockEimzoServer', () => {
  it('serves relative URLs and forced statuses', async () => {
    const server = mockEimzoServer({ statuses: { '/backend/auth': -10 } });
    const challenge = await (await server.fetch('/frontend/challenge')).json();
    expect(challenge).toMatchObject({ status: 1, ttl: 120 });
    const auth = await (await server.fetch('/backend/auth', { method: 'POST', body: 'x' })).json();
    expect(auth.status).toBe(-10);
    expect((await server.fetch('/nope')).status).toBe(404);
  });
});
