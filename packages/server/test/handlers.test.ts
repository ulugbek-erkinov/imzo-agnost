import { toBase64, utf8 } from '@imzokit/gost';
import { mockEimzoServer, mockPkcs7 } from '@imzokit/testing';
import { describe, expect, it } from 'vitest';
import { createImzoHandlers, createImzoServer, type HttpClient } from '../src/index.ts';

const ctx = { userIp: '1.2.3.4' };

const api = (options: Parameters<typeof mockEimzoServer>[0] = {}, http?: HttpClient) => {
  const mock = mockEimzoServer(options);
  const viaMock: HttpClient = async (r) => {
    const res = await mock.fetch(r.url, { method: r.method, body: r.body ?? null });
    return { status: res.status, text: await res.text() };
  };
  return createImzoHandlers(
    createImzoServer({ baseUrl: 'http://e', host: 'example.uz', http: http ?? viaMock }),
  );
};

const down: HttpClient = async () => {
  throw new TypeError('fetch failed');
};

const doc = toBase64(utf8('contract'));
const signed = mockPkcs7('pfx-key-1', doc, false);

describe('createImzoHandlers', () => {
  it('login returns the signer', async () => {
    const r = await api().login(signed, ctx);
    expect(r).toMatchObject({ status: 200, body: { user: { name: 'IVANOV IVAN' } } });
  });

  it('login maps bad input to 400, rejection to 401, outage to 503', async () => {
    expect((await api().login(undefined, ctx)).status).toBe(400);
    expect((await api({ statuses: { '/backend/auth': -10 } }).login(signed, ctx)).status).toBe(401);
    expect((await api({ statuses: { '/backend/auth': -1 } }).login(signed, ctx)).status).toBe(503);
  });

  it('network failures are 503, never an invalid signature', async () => {
    const r = await api({}, down).login(signed, ctx);
    expect(r.status).toBe(503);
  });

  it('mobileLogin requires documentId', async () => {
    expect((await api().mobileLogin({}, ctx)).status).toBe(400);
    expect((await api().mobileLogin({ documentId: 'DOC1' }, ctx)).status).toBe(200);
  });

  it('verifyDocument checks the signed bytes', async () => {
    const ok = await api().verifyDocument({ document: doc, pkcs7: signed }, ctx);
    expect(ok).toMatchObject({
      status: 200,
      body: { signers: [{ name: 'IVANOV IVAN', serialNumber: '7700001' }] },
    });
    const other = await api().verifyDocument({ document: toBase64(utf8('x')), pkcs7: signed }, ctx);
    expect(other).toMatchObject({ status: 400, body: { error: { code: 'DOCUMENT_MISMATCH' } } });
  });

  it('health is 200 when e-imzo-server answers', async () => {
    expect((await api().health()).status).toBe(200);
  });
});
