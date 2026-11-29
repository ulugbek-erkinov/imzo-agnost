/**
 * The HTTP contract every backend example implements (see examples/README.md).
 * Run through `node run.ts <backend>`; BACKEND_URL points at the running example.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mockPkcs7 } from '@imzokit/testing';

const base = process.env.BACKEND_URL ?? 'http://127.0.0.1:3000';
const b64 = (text: string): string => Buffer.from(text, 'utf8').toString('base64');

/** The union of every JSON reply in the contract; each test reads only its own fields. */
interface Reply {
  ok?: boolean;
  status?: number;
  challenge?: string;
  documentId?: string;
  user?: { name: string; pinfl?: string };
  signers?: { name: string; signingTime: string }[];
  pkcs7?: string;
  error?: { code: string; message: string };
}

const call = async (method: string, path: string, body?: unknown) => {
  const init: RequestInit = { method };
  if (typeof body === 'string') {
    init.body = body;
    init.headers = { 'content-type': 'text/plain' };
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers = { 'content-type': 'application/json' };
  }
  const response = await fetch(`${base}${path}`, init);
  const text = await response.text();
  let json: Reply = {};
  try {
    json = JSON.parse(text) as Reply;
  } catch {
    // not JSON (e.g. a framework's default 404 page)
  }
  return { status: response.status, headers: response.headers, json, text };
};

test('GET /api/health reports e-imzo-server', async () => {
  const r = await call('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
});

test('GET /frontend/challenge is proxied and never cached', async () => {
  const r = await call('GET', '/frontend/challenge');
  assert.equal(r.status, 200);
  assert.equal(r.json.status, 1);
  assert.match(r.json.challenge ?? '', /\S+/);
  assert.match(r.headers.get('cache-control') ?? '', /no-store/);
});

test('/backend/* and unlisted /frontend/* routes are not exposed', async () => {
  assert.equal((await call('POST', '/backend/auth', 'x')).status, 404);
  assert.equal((await call('POST', '/frontend/pkcs7/join', 'a|b')).status, 404);
});

test('POST /api/auth/login verifies a signed challenge', async () => {
  const { json } = await call('GET', '/frontend/challenge');
  const pkcs7 = mockPkcs7('pfx-key-1', b64(json.challenge ?? ''), false);
  const r = await call('POST', '/api/auth/login', pkcs7);
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.user?.name, 'IVANOV IVAN');
  assert.equal(r.json.user?.pinfl, '30000000000000');
});

test('POST /api/auth/login rejects an empty body', async () => {
  const r = await call('POST', '/api/auth/login', '');
  assert.equal(r.status, 400, r.text);
  assert.ok(r.json.error?.message);
});

test('POST /api/auth/mobile completes the ID-card login', async () => {
  const started = await call('POST', '/frontend/mobile/auth', '');
  assert.equal(started.status, 200, started.text);
  assert.ok(started.json.documentId);
  const r = await call('POST', '/api/auth/mobile', { documentId: started.json.documentId });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.user?.name, 'IVANOV IVAN');
});

test('POST /api/documents/verify timestamps and checks the signed bytes', async () => {
  const document = b64('Shartnoma №1, 2026-11-29');
  const pkcs7 = mockPkcs7('pfx-key-1', document, false);
  const r = await call('POST', '/api/documents/verify', { document, pkcs7 });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.signers?.length, 1);
  assert.equal(r.json.signers?.[0]?.name, 'IVANOV IVAN');
  assert.ok(r.json.signers?.[0]?.signingTime);
  assert.ok(r.json.pkcs7);
});

test('POST /api/documents/verify refuses a signature over other bytes', async () => {
  const pkcs7 = mockPkcs7('pfx-key-1', b64('original'), false);
  const r = await call('POST', '/api/documents/verify', { document: b64('tampered'), pkcs7 });
  assert.equal(r.status, 400, r.text);
  assert.ok(r.json.error?.message);
});
