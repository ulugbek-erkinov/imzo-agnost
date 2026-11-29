import { fixtures, mockEimzo, readMockPkcs7 } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { createApp, effectScope } from 'vue';
import { createImzoPlugin, useKeys, useLogin, useSign } from '../src/index.ts';

const until = async (check: () => boolean): Promise<void> => {
  for (let i = 0; i < 200 && !check(); i++) await new Promise((r) => setTimeout(r, 5));
};

describe('@imzokit/vue composables', () => {
  it('useKeys loads keys, useSign and useLogin run end to end', async () => {
    const plugin = createImzoPlugin({
      desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) },
    });
    const app = createApp({ render: () => null });
    app.use(plugin);
    const fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
      String(input) === '/frontend/challenge'
        ? Response.json({ status: 1, challenge: 'abc' })
        : Response.json({ ok: true, body: String(init?.body) })) as typeof globalThis.fetch;
    const scope = effectScope();
    const { keys, sign, login } = app.runWithContext(() =>
      scope.run(() => ({ keys: useKeys(), sign: useSign(), login: useLogin({ fetch }) })),
    )!;
    await until(() => keys.keys.value.length > 0);
    const key = keys.keys.value[0];
    if (!key) throw new Error('no key');

    const signed = await sign.run(key, 'hello');
    expect(new TextDecoder().decode(readMockPkcs7(signed.pkcs7).data)).toBe('hello');
    expect(sign.result.value?.pkcs7).toBe(signed.pkcs7);

    await login.run(key);
    expect(login.pending.value).toBe(false);
    expect(login.result.value).toMatchObject({ ok: true });
    scope.stop();
  });
});
