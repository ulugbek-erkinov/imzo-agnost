import {
  createEnvironmentInjector,
  type EnvironmentInjector,
  Injector,
  runInInjectionContext,
} from '@angular/core';
import { fixtures, mockEimzo, readMockPkcs7 } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { injectKeys, injectLogin, injectSign, provideImzo } from '../src/index.ts';

const until = async (check: () => boolean): Promise<void> => {
  for (let i = 0; i < 200 && !check(); i++) await new Promise((r) => setTimeout(r, 5));
};

describe('@imzokit/angular inject*', () => {
  it('injectKeys, injectSign and injectLogin expose signals', async () => {
    const root = createEnvironmentInjector([], Injector.NULL as unknown as EnvironmentInjector);
    const injector = createEnvironmentInjector(
      [provideImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } })],
      root,
    );
    const fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
      String(input) === '/frontend/challenge'
        ? Response.json({ status: 1, challenge: 'abc' })
        : Response.json({ user: 'ok', body: String(init?.body) })) as typeof globalThis.fetch;
    const { keys, sign, login } = runInInjectionContext(injector, () => ({
      keys: injectKeys(),
      sign: injectSign(),
      login: injectLogin<{ user: string }>({ fetch }),
    }));
    await until(() => keys.keys().length > 0);
    const key = keys.keys()[0];
    if (!key) throw new Error('no key');
    const signed = await sign.run(key, 'hello');
    expect(new TextDecoder().decode(readMockPkcs7(signed.pkcs7).data)).toBe('hello');
    expect(sign.pending()).toBe(false);
    await login.run(key);
    expect(login.result()).toMatchObject({ user: 'ok' });
    injector.destroy();
  });
});
