import { isImzoError } from '@imzokit/protocol';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  defaultUrl,
  type EimzoExtension,
  extensionTransport,
  TIMEOUTS,
  timeoutFor,
  webSocketTransport,
} from '../src/index.ts';

type Behaviour = 'reply' | 'refuse' | 'refuse-node' | 'silent' | 'garbage' | 'drop';

/** Minimal WebSocket double that plays one scripted behaviour per instance. */
function fakeSocket(behaviour: Behaviour, reply: unknown = { success: true }) {
  const sent: string[] = [];
  const instances: FakeWebSocket[] = [];
  class FakeWebSocket extends EventTarget {
    readonly CONNECTING = 0;
    readonly OPEN = 1;
    readyState = 0;
    closedWith: number | undefined;
    constructor(readonly url: string) {
      super();
      instances.push(this);
      queueMicrotask(() => {
        if (behaviour === 'refuse-node') {
          // Node's WebSocket: only `error`, no `close`, readyState stays CONNECTING.
          this.dispatchEvent(new Event('error'));
          return;
        }
        if (behaviour === 'refuse') {
          this.readyState = 3;
          this.dispatchEvent(Object.assign(new Event('close'), { code: 1006 }));
          return;
        }
        this.readyState = 1;
        this.dispatchEvent(new Event('open'));
      });
    }
    send(data: string): void {
      sent.push(data);
      queueMicrotask(() => {
        if (behaviour === 'reply')
          this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(reply) }));
        if (behaviour === 'garbage')
          this.dispatchEvent(new MessageEvent('message', { data: '{not json' }));
        if (behaviour === 'drop') {
          this.readyState = 3;
          this.dispatchEvent(Object.assign(new Event('close'), { code: 1011 }));
        }
      });
    }
    close(code: number): void {
      this.closedWith = code;
      this.readyState = 3;
    }
  }
  return { WebSocket: FakeWebSocket as unknown as typeof WebSocket, sent, instances };
}

afterEach(() => vi.unstubAllGlobals());

describe('defaultUrl', () => {
  it('uses the TLS port on https pages and the plain port elsewhere', () => {
    expect(defaultUrl('https:')).toBe('wss://127.0.0.1:64443/service/cryptapi');
    expect(defaultUrl('http:')).toBe('ws://127.0.0.1:64646/service/cryptapi');
    expect(defaultUrl(undefined)).toBe('ws://127.0.0.1:64646/service/cryptapi');
  });
});

describe('timeoutFor', () => {
  it('gives password and PIN dialogs the long timeout', () => {
    expect(timeoutFor({ plugin: 'pkcs7', name: 'create_pkcs7' })).toBe(TIMEOUTS.interactive);
    expect(timeoutFor({ plugin: 'pfx', name: 'list_all_certificates' })).toBe(TIMEOUTS.quick);
    expect(timeoutFor({ name: 'version' }, { timeoutMs: 5 })).toBe(5);
  });
});

describe('webSocketTransport', () => {
  it('sends one frame, returns the reply and closes the socket', async () => {
    const fake = fakeSocket('reply', { success: true, major: '6', minor: '3' });
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fake.WebSocket });
    await expect(t.send({ name: 'version' })).resolves.toEqual({
      success: true,
      major: '6',
      minor: '3',
    });
    expect(fake.sent).toEqual(['{"name":"version"}']);
    expect(fake.instances[0]?.closedWith).toBe(1000);
  });

  it('reports NOT_RUNNING when the socket never opens', async () => {
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fakeSocket('refuse').WebSocket });
    await expect(t.send({ name: 'version' })).rejects.toSatisfy((e) =>
      isImzoError(e, 'NOT_RUNNING'),
    );
  });

  it('reports NOT_RUNNING on Node, where a refused socket fires only "error"', async () => {
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fakeSocket('refuse-node').WebSocket });
    await expect(t.send({ name: 'version' })).rejects.toSatisfy((e) =>
      isImzoError(e, 'NOT_RUNNING'),
    );
  });

  it('reports PERMISSION_DENIED when Local Network Access was denied', async () => {
    vi.stubGlobal('navigator', { permissions: { query: async () => ({ state: 'denied' }) } });
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fakeSocket('refuse').WebSocket });
    await expect(t.send({ name: 'version' })).rejects.toSatisfy((e) =>
      isImzoError(e, 'PERMISSION_DENIED'),
    );
  });

  it('times out and closes the socket', async () => {
    const fake = fakeSocket('silent');
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fake.WebSocket });
    await expect(t.send({ name: 'version' }, { timeoutMs: 20 })).rejects.toSatisfy((e) =>
      isImzoError(e, 'TIMEOUT'),
    );
    expect(fake.instances[0]?.closedWith).toBe(1000);
  });

  it('honours an AbortSignal', async () => {
    const t = webSocketTransport({ url: 'ws://x', WebSocket: fakeSocket('silent').WebSocket });
    const controller = new AbortController();
    const pending = t.send({ name: 'version' }, { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toSatisfy((e) => isImzoError(e, 'ABORTED'));
  });

  it('rejects invalid JSON and early closes as INVALID_RESPONSE', async () => {
    for (const behaviour of ['garbage', 'drop'] as const) {
      const t = webSocketTransport({ url: 'ws://x', WebSocket: fakeSocket(behaviour).WebSocket });
      await expect(t.send({ name: 'version' })).rejects.toSatisfy((e) =>
        isImzoError(e, 'INVALID_RESPONSE'),
      );
    }
  });
});

describe('extensionTransport', () => {
  it('routes special frames to their extension methods', async () => {
    const calls: string[] = [];
    const ok = (name: string) => (cb: (e: unknown, d: { success: boolean }) => void) => {
      calls.push(name);
      cb(null, { success: true });
    };
    const ext: EimzoExtension = {
      version: ok('version'),
      apidoc: ok('apidoc'),
      apikey: (_keys, cb) => ok('apikey')(cb),
      callFunction: (frame, cb) => ok(`call:${frame.plugin}.${frame.name}`)(cb),
    };
    const t = extensionTransport(ext);
    await t.send({ name: 'version' });
    await t.send({ name: 'apikey', arguments: ['localhost', 'KEY'] });
    await t.send({ plugin: 'pfx', name: 'list_all_certificates' });
    expect(calls).toEqual(['version', 'apikey', 'call:pfx.list_all_certificates']);
  });
});
