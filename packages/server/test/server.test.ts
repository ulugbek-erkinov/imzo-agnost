import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { toBase64, utf8 } from '@imzokit/gost';
import { isImzoError } from '@imzokit/protocol';
import { mockEimzoServer, mockPkcs7 } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import {
  createFrontendProxy,
  createImzoServer,
  defaultHttpClient,
  type HttpClient,
} from '../src/index.ts';

const ctx = { userIp: '1.2.3.4' };

/** Route the client through the in-memory e-imzo-server. */
const viaMock = (options = {}) => {
  const mock = mockEimzoServer(options);
  const http: HttpClient = async (r) => {
    const res = await mock.fetch(r.url, {
      method: r.method,
      headers: r.headers,
      body: r.body ?? null,
      signal: r.signal,
    });
    return { status: res.status, text: await res.text() };
  };
  return {
    mock,
    client: createImzoServer({ baseUrl: 'http://e-imzo-server:8080', host: 'example.uz', http }),
  };
};

const signed = (text: string) => mockPkcs7('pfx-key-1', toBase64(utf8(text)), false);

describe('default HTTP client', () => {
  it('really sends Host and X-Real-IP (fetch would drop Host)', async () => {
    const seen = await new Promise<Record<string, unknown>>((resolve) => {
      const srv = createServer((req, res) => {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          res.end(JSON.stringify({ status: 1, subjectCertificateInfo: {} }));
          srv.close();
          resolve({ host: req.headers.host, ip: req.headers['x-real-ip'], body, path: req.url });
        });
      }).listen(0, async () => {
        const { port } = srv.address() as AddressInfo;
        await createImzoServer({
          baseUrl: `http://127.0.0.1:${port}`,
          host: 'example.uz',
          http: defaultHttpClient,
        }).auth('MIIB+/=', ctx);
      });
    });
    expect(seen).toEqual({
      host: 'example.uz',
      ip: '1.2.3.4',
      body: 'MIIB+/=',
      path: '/backend/auth',
    });
  });
});

describe('ImzoServer', () => {
  it('returns typed ok / rejected / infrastructure outcomes', async () => {
    expect((await viaMock().client.auth(signed('challenge'), ctx)).kind).toBe('ok');
    const vpnDown = await viaMock({ statuses: { '/backend/auth': -1 } }).client.auth('x', ctx);
    expect(vpnDown).toMatchObject({
      kind: 'infrastructure',
      status: -1,
      code: 'status_check_failed',
    });
    const bad = await viaMock({ statuses: { '/backend/auth': -10 } }).client.auth('x', ctx);
    expect(bad).toMatchObject({ kind: 'rejected', code: 'signature_invalid' });
  });

  it('verifies attached PKCS#7 and returns the document bytes', async () => {
    const result = await viaMock().client.verifyAttached(signed('Shartnoma'), ctx);
    expect(result.kind === 'ok' && new TextDecoder().decode(result.document)).toBe('Shartnoma');
  });

  it('sends detached data as "data|pkcs7" and mobile verify as a form', async () => {
    const { mock, client } = viaMock();
    await client.verifyDetached(utf8('abc'), signed('abc'), ctx);
    expect(mock.requests.at(-1)?.body.startsWith('YWJj|')).toBe(true);
    await client.mobile.verify('DOC1', utf8('a+b'), ctx);
    expect(mock.requests.at(-1)?.body).toBe('documentId=DOC1&document=YSti');
  });

  it('joins multiple signatures, verifying each step against the reference document', async () => {
    const { mock, client } = viaMock();
    const result = await client.joinAndVerify(
      [signed('doc'), signed('doc'), signed('doc')],
      utf8('doc'),
      ctx,
    );
    expect(result.kind).toBe('ok');
    expect(mock.requests.filter((r) => r.path.endsWith('/join'))).toHaveLength(2);
    await expect(
      client.joinAndVerify([signed('doc'), signed('other')], utf8('doc'), ctx),
    ).rejects.toSatisfy((e) => isImzoError(e, 'DOCUMENT_MISMATCH'));
  });

  it('throws SERVER_STATUS for failing utility calls and reports health', async () => {
    const { client } = viaMock({ statuses: { '/frontend/challenge': -9 } });
    await expect(client.challenge()).rejects.toSatisfy((e) => isImzoError(e, 'SERVER_STATUS'));
    const health = await viaMock().client.health();
    expect(health.version).toBe('2.0.0');
    expect(typeof health.vpnKeyDaysLeft).toBe('number');
  });
});

describe('createFrontendProxy', () => {
  it('forwards allowed routes with the client IP and blocks /backend', async () => {
    const forwarded: { url: string; headers: Record<string, string> }[] = [];
    const proxy = createFrontendProxy({
      upstream: 'http://e-imzo-server:8080',
      http: async (r) => {
        forwarded.push({ url: r.url, headers: r.headers });
        return { status: 200, text: '{"status":1,"challenge":"c","ttl":120}' };
      },
    });
    const ok = await proxy(new Request('https://example.uz/api/frontend/challenge'), '5.6.7.8');
    expect(ok.status).toBe(200);
    expect(ok.headers.get('cache-control')).toBe('no-store');
    expect(forwarded[0]).toEqual({
      url: 'http://e-imzo-server:8080/frontend/challenge',
      headers: { Host: 'example.uz', 'X-Real-IP': '5.6.7.8', Accept: 'application/json' },
    });
    const blocked = await proxy(
      new Request('https://example.uz/backend/auth', { method: 'POST', body: 'x' }),
      '5.6.7.8',
    );
    expect(blocked.status).toBe(404);
    expect(forwarded).toHaveLength(1);
  });

  it('answers 503 in e-imzo-server shape when the upstream is unreachable', async () => {
    const proxy = createFrontendProxy({
      upstream: 'http://e-imzo-server:8080',
      http: async () => {
        throw new TypeError('fetch failed');
      },
    });
    const down = await proxy(new Request('https://example.uz/frontend/challenge'), '5.6.7.8');
    expect(down.status).toBe(503);
    expect(down.headers.get('cache-control')).toBe('no-store');
    expect(await down.json()).toEqual({ status: -1, message: 'e-imzo-server is unavailable' });
  });
});
