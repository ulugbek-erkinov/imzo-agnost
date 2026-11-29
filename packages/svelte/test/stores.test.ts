import { fixtures, mockEimzo } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { imzoStore, keysStore, loginStore, signStore } from '../src/index.ts';

const until = async (check: () => boolean): Promise<void> => {
  for (let i = 0; i < 200 && !check(); i++) await new Promise((r) => setTimeout(r, 5));
};

describe('@imzokit/svelte stores', () => {
  it('keysStore, signStore and loginStore follow the store contract', async () => {
    const imzo = imzoStore({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
    await imzo.store.connect();
    let keys: readonly unknown[] = [];
    const stopKeys = keysStore(imzo.store).subscribe((k) => (keys = k));
    await until(() => keys.length > 0);
    const [key] = await imzo.store.refreshKeys();
    if (!key) throw new Error('no key');

    const sign = signStore(imzo.store);
    const pending: boolean[] = [];
    const stopSign = sign.subscribe((s) => pending.push(s.pending));
    await sign.run(key, 'hello');
    expect(pending).toEqual([false, true, false]);

    const fetch = (async (input: RequestInfo | URL) =>
      String(input) === '/frontend/challenge'
        ? Response.json({ status: 1, challenge: 'abc' })
        : Response.json({ user: 'ok' })) as typeof globalThis.fetch;
    const login = loginStore<{ user: string }>(imzo.store, { fetch });
    let result: unknown;
    const stopLogin = login.subscribe((s) => (result = s.result));
    await login.run(key);
    expect(result).toEqual({ user: 'ok' });
    stopKeys();
    stopSign();
    stopLogin();
  });
});
