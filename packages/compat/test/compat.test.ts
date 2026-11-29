import { fixtures, mockEimzo, readMockPkcs7 } from '@imzokit/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  CAPIWS,
  EIMZOClient,
  eimzoApi,
  type LegacyKeyItem,
  pfxPlugin,
  setCompatTransport,
} from '../src/index.ts';

const promisify = <T>(fn: (ok: (v: T) => void, fail: (e: unknown) => void) => void) =>
  new Promise<T>((res, rej) => fn(res, rej));

describe('@imzokit/compat', () => {
  it('runs the classic EIMZOClient flow: list keys, load, createPkcs7', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setCompatTransport(mockEimzo({ pfx: [fixtures.pfx.valid] }));
    const items = await promisify<LegacyKeyItem[]>((ok, fail) =>
      EIMZOClient.listAllUserKeys(
        (_item, i) => `k${i}`,
        (_id, item) => item,
        (list) => ok(list as LegacyKeyItem[]),
        fail,
      ),
    );
    expect(items[0]).toMatchObject({
      type: 'pfx',
      CN: 'ivanov ivan',
      PINFL: '30000000000000',
      expired: false,
    });
    const id = await promisify<string>((ok, fail) =>
      EIMZOClient.loadKey(items[0] as LegacyKeyItem, ok, fail),
    );
    const pkcs7 = await promisify<string>((ok, fail) =>
      EIMZOClient.createPkcs7(id, 'salom', null, ok, fail),
    );
    expect(new TextDecoder().decode(readMockPkcs7(pkcs7).data)).toBe('salom');
  });

  it('keeps CAPIWS and plugin objects working, warning once per API', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setCompatTransport(mockEimzo({ pfx: [fixtures.pfx.valid] }));
    const version = await promisify<{ major: string }>((ok, fail) =>
      CAPIWS.version((_e, d) => ok(d as never), fail),
    );
    expect(version.major).toBe('6');
    const list = (await pfxPlugin.listAllCertificatesAsync?.()) as { certificates: unknown[] };
    expect(list.certificates).toHaveLength(1);
    expect(eimzoApi.pfx).toBeDefined();
    await pfxPlugin.listAllCertificatesAsync?.();
    expect(
      warn.mock.calls.filter(([m]) => String(m).includes('listAllCertificatesAsync')),
    ).toHaveLength(1);
  });
});
