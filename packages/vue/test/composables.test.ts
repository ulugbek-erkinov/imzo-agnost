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

describe('useLogin mobile prompt', () => {
  it('keeps the QR visible while waiting and hides it when done', async () => {
    const { mockEimzoServer } = await import('@imzokit/testing');
    const { watch } = await import('vue');
    const server = mockEimzoServer();
    const app = createApp({ render: () => null });
    app.use(
      createImzoPlugin({
        desktop: false,
        mobile: { base: '/frontend/mobile', fetch: server.fetch },
      }),
    );
    const fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
      String(input).startsWith('/frontend')
        ? server.fetch(String(input), init)
        : Response.json({ ok: true })) as typeof globalThis.fetch;
    const prompts: (string | undefined)[] = [];
    const scope = effectScope();
    const login = app.runWithContext(() =>
      scope.run(() => {
        const l = useLogin({ fetch });
        watch(
          () => l.prompt.value?.type,
          (t) => prompts.push(t),
          { flush: 'sync' },
        );
        return l;
      }),
    )!;
    await login.run('mobile', { mobile: { presentation: 'qr', poll: { minMs: 1 } } });
    // qr stays through the waiting events, then disappears once done.
    expect(prompts).toEqual(['qr', undefined]);
    scope.stop();
  });
});
