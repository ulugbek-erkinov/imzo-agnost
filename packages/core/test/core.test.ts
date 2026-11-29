import { fixtures, mockEimzo, mockEimzoServer, readMockPkcs7 } from '@imzokit/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createImzo, type ImzoSnapshot } from '../src/index.ts';

afterEach(() => vi.unstubAllGlobals());

describe('ImzoStore', () => {
  it('connects to desktop, loads keys and signs, notifying subscribers', async () => {
    const eimzo = mockEimzo({ pfx: [fixtures.pfx.valid] });
    const store = createImzo({ desktop: { transport: eimzo } });
    const seen: ImzoSnapshot['status'][] = [];
    store.subscribe(() => seen.push(store.getSnapshot().status));

    await store.connect();
    expect(store.getSnapshot()).toMatchObject({
      status: 'ready',
      channel: 'desktop',
      desktop: 'ready',
      version: '6.3.7',
    });
    const [key] = await store.refreshKeys();
    if (!key) throw new Error('no key');
    const first = await store.sign(key, 'one');
    await store.sign(key, 'two');
    expect(readMockPkcs7(first.pkcs7).signerId).toMatch(/^pfx-key-/);
    // The key is loaded once and reused, so E-IMZO does not ask for the password twice.
    expect(eimzo.calls.filter((c) => c.name === 'load_key')).toHaveLength(1);
    expect(seen.slice(0, 2)).toEqual(['connecting', 'ready']);

    await store.dispose();
    expect(eimzo.loadedKeys.size).toBe(0);
    expect(store.getSnapshot().status).toBe('idle');
  });

  it('falls back to the mobile flow when E-IMZO is not installed', async () => {
    const server = mockEimzoServer();
    const store = createImzo({
      desktop: { transport: mockEimzo({ offline: true }) },
      mobile: { base: '/frontend/mobile', fetch: server.fetch },
    });
    expect(await store.connect()).toMatchObject({
      status: 'ready',
      channel: 'mobile',
      desktop: 'not-installed',
    });
    const done = await store.mobileSign({ auth: true }, undefined, {
      presentation: 'qr',
      poll: { minMs: 1 },
    });
    expect(done.documentId).toMatch(/^DOC/);
  });

  it('skips desktop on phones and reports unavailable with no channel', async () => {
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)',
    });
    const phone = createImzo({ mobile: '/frontend/mobile' });
    expect(await phone.connect()).toMatchObject({ channel: 'mobile', desktop: 'skipped' });
    const none = createImzo({ desktop: { transport: mockEimzo({ offline: true }) } });
    expect(await none.connect()).toMatchObject({ status: 'unavailable', channel: undefined });
  });

  it('shares one connection attempt between concurrent callers', async () => {
    const eimzo = mockEimzo();
    const store = createImzo({ desktop: { transport: eimzo } });
    await Promise.all([store.connect(), store.connect(), store.connect()]);
    expect(eimzo.calls.filter((c) => c.name === 'version')).toHaveLength(1);
  });
});
