import { fixtures, mockEimzo, mockEimzoServer, readMockPkcs7 } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { createAction, createImzo, createLogin, ImzoError } from '../src/index.ts';

describe('createAction', () => {
  it('tracks pending, result and error, notifying subscribers', async () => {
    const action = createAction(async (n: number) => {
      if (n < 0) throw new Error('negative');
      return n * 2;
    });
    const seen: boolean[] = [];
    action.subscribe(() => seen.push(action.getSnapshot().pending));
    await expect(action.run(21)).resolves.toBe(42);
    expect(action.getSnapshot()).toEqual({ pending: false, error: undefined, result: 42 });
    await expect(action.run(-1)).rejects.toBeInstanceOf(ImzoError);
    expect(action.getSnapshot().error?.message).toBe('negative');
    expect(seen).toEqual([true, false, true, false]);
    action.reset();
    expect(action.getSnapshot()).toEqual({ pending: false, error: undefined, result: undefined });
  });

  it('lets only the latest run update the state', async () => {
    const { promise: slow, resolve: release } = Promise.withResolvers<string>();
    const action = createAction((v: string) => (v === 'slow' ? slow : Promise.resolve(v)));
    const first = action.run('slow');
    await action.run('fast');
    release('slow');
    await first;
    expect(action.getSnapshot().result).toBe('fast');
  });
});

const backend = () => {
  const server = mockEimzoServer();
  const issued: string[] = [];
  const fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    if (url.startsWith('/frontend/')) {
      const res = await server.fetch(url, init);
      const body = await res.clone().json();
      if (body.challenge) issued.push(body.challenge);
      return res;
    }
    if (url === '/api/auth/login') {
      const signed = new TextDecoder().decode(readMockPkcs7(String(init?.body)).data);
      return issued.includes(signed)
        ? Response.json({ user: { name: 'IVANOV IVAN' } })
        : Response.json({ error: { message: 'Challenge not found' } }, { status: 401 });
    }
    if (url === '/api/auth/mobile') {
      const { documentId } = JSON.parse(String(init?.body));
      return Response.json({ user: { name: 'MOBILE', documentId } });
    }
    return new Response('Not found', { status: 404 });
  };
  return { server, fetch: fetch as typeof globalThis.fetch };
};

describe('createLogin', () => {
  it('signs the challenge with a desktop key and returns the backend reply', async () => {
    const { fetch } = backend();
    const store = createImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
    await store.connect();
    const [key] = await store.refreshKeys();
    if (!key) throw new Error('no key');
    const login = createLogin<{ user: { name: string } }>(store, { fetch });
    await expect(login(key)).resolves.toEqual({ user: { name: 'IVANOV IVAN' } });
  });

  it('runs the ID-card flow and posts the documentId', async () => {
    const { server, fetch } = backend();
    const store = createImzo({
      desktop: false,
      mobile: { base: '/frontend/mobile', fetch: server.fetch },
    });
    await store.connect();
    const events: string[] = [];
    const reply = await createLogin<{ user: { documentId: string } }>(store, { fetch })('mobile', {
      onEvent: (e) => events.push(e.type),
      mobile: { presentation: 'qr', poll: { minMs: 1 } },
    });
    expect(reply.user.documentId).toMatch(/^DOC/);
    expect(events).toContain('qr');
    expect(events.at(-1)).toBe('done');
  });

  it('turns a backend error into ImzoError with its message and status', async () => {
    const store = createImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
    await store.connect();
    const [key] = await store.refreshKeys();
    if (!key) throw new Error('no key');
    const fetch = (async (input: RequestInfo | URL) =>
      String(input).startsWith('/frontend/')
        ? Response.json({ status: 1, challenge: 'c' })
        : Response.json(
            { error: { message: 'Signature rejected' } },
            { status: 401 },
          )) as typeof globalThis.fetch;
    await expect(createLogin(store, { fetch })(key)).rejects.toMatchObject({
      code: 'SERVER_STATUS',
      status: 401,
      message: 'Signature rejected',
    });
  });
});

describe('nextPrompt', () => {
  it('keeps the QR while waiting and clears it when done', async () => {
    const { nextPrompt } = await import('../src/index.ts');
    const qr = { type: 'qr', code: 'c', hash: 'h', svg: '<svg/>' } as const;
    let prompt = nextPrompt(undefined, { type: 'created', siteId: 's', documentId: 'd' });
    expect(prompt).toBeUndefined();
    prompt = nextPrompt(prompt, qr);
    prompt = nextPrompt(prompt, { type: 'waiting', attempt: 1, remainingMs: 119_000 });
    expect(prompt).toEqual({ ...qr, remainingMs: 119_000 });
    expect(nextPrompt(prompt, { type: 'done', siteId: 's', documentId: 'd' })).toBeUndefined();
  });
});
