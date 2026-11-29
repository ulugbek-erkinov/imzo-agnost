import { readFileSync } from 'node:fs';
import { isImzoError } from '@imzokit/protocol';
import { mockEimzoServer } from '@imzokit/testing';
import jsqrModule from 'jsqr';
import { describe, expect, it } from 'vitest';
import {
  buildMobileCode,
  deeplinkUrl,
  encodeQr,
  hashForMobile,
  isMobileDevice,
  type MobileEvent,
  mobileSession,
  mobileSign,
  type QrCode,
  type QrEcc,
  qrToSvg,
} from '../src/index.ts';

const vectors = JSON.parse(
  readFileSync(new URL('../../../spec/vectors/ozdst1106.json', import.meta.url), 'utf8'),
) as {
  mobileCode: { siteId: string; documentId: string; challenge: string; code: string };
};

// jsqr is CommonJS: Vite hands us the function, Node's ESM loader the exports object.
const jsQR = (typeof jsqrModule === 'function'
  ? jsqrModule
  : (jsqrModule as unknown as { default: unknown }).default) as unknown as (
  data: Uint8ClampedArray,
  width: number,
  height: number,
) => { data: string } | null;

/** Rasterise a QR code and read it back with jsQR, an independent decoder. */
function decode(qr: QrCode, scale = 4, margin = 4): string | undefined {
  const side = (qr.size + margin * 2) * scale;
  const rgba = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (!qr.modules[y * qr.size + x]) continue;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const p = (((y + margin) * scale + dy) * side + (x + margin) * scale + dx) * 4;
          rgba[p] = rgba[p + 1] = rgba[p + 2] = 0;
        }
      }
    }
  }
  return jsQR(rgba, side, side)?.data;
}

describe('QR encoder', () => {
  it('produces codes an independent decoder reads, across versions and ECC levels', () => {
    for (const ecc of ['L', 'M', 'Q', 'H'] as QrEcc[]) {
      for (const length of [1, 17, 40, 84, 150, 300]) {
        const text = 'E-IMZO 0123456789abcdef'.repeat(20).slice(0, length);
        const qr = encodeQr(text, ecc);
        expect(decode(qr), `${ecc} ${length} -> v${qr.version}`).toBe(text);
      }
    }
  });

  it('encodes the deeplink code in a version 5 symbol at level M', () => {
    const qr = encodeQr(vectors.mobileCode.code);
    expect(qr.version).toBe(5);
    expect(decode(qr)).toBe(vectors.mobileCode.code);
  });

  it('renders a self-contained SVG', () => {
    const svg = qrToSvg(encodeQr('imzo'), { title: 'a < b' });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('<title>a &#60; b</title>');
  });
});

describe('deeplink code', () => {
  it('matches the official e-imzo-mobile.js output', async () => {
    const { siteId, documentId, challenge, code } = vectors.mobileCode;
    expect(buildMobileCode(siteId, documentId, await hashForMobile(challenge))).toBe(code);
    expect(deeplinkUrl(code)).toBe(`eimzo://sign?qc=${code}`);
  });

  it('detects phones', () => {
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 15)')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe(false);
  });
});

describe('mobileSession', () => {
  it('runs login: created -> qr -> waiting -> done, posting form-encoded status polls', async () => {
    const server = mockEimzoServer({ pendingPolls: 2 });
    const events: MobileEvent['type'][] = [];
    const done = await mobileSign(
      {
        endpoints: { base: 'https://example.uz/frontend/mobile', fetch: server.fetch },
        intent: { auth: true },
        presentation: 'qr',
        poll: { minMs: 1, maxMs: 2 },
      },
      (e) => events.push(e.type),
    );
    expect(events).toEqual(['created', 'qr', 'waiting', 'waiting', 'done']);
    expect(done.documentId).toMatch(/^DOC/);
    const status = server.requests.find((r) => r.path.endsWith('/status'));
    expect(status?.body).toBe(`documentId=${done.documentId}`);
  });

  it('hashes the document bytes when signing and offers a deeplink on phones', async () => {
    const server = mockEimzoServer();
    const doc = new TextEncoder().encode('Shartnoma №1');
    const session = mobileSession({
      endpoints: { base: '/frontend/mobile', fetch: server.fetch },
      intent: { sign: doc },
      presentation: 'deeplink',
      poll: { minMs: 1 },
    });
    const events: MobileEvent[] = [];
    for await (const e of session) events.push(e);
    const link = events.find((e) => e.type === 'deeplink');
    expect(link?.type === 'deeplink' && link.hash).toBe(await hashForMobile(doc));
    expect(link?.type === 'deeplink' && link.url.startsWith('eimzo://sign?qc=0000DOC')).toBe(true);
  });

  it('expires with MOBILE_EXPIRED when the phone never uploads', async () => {
    const server = mockEimzoServer({ pendingPolls: 1_000 });
    await expect(
      mobileSign({
        endpoints: { base: '/frontend/mobile', fetch: server.fetch },
        intent: { auth: true },
        presentation: 'qr',
        timeoutMs: 30,
        poll: { minMs: 5 },
      }),
    ).rejects.toSatisfy((e) => isImzoError(e, 'MOBILE_EXPIRED'));
  });

  it('surfaces server errors with their status', async () => {
    const server = mockEimzoServer({ statuses: { '/frontend/mobile/status': -1 } });
    await expect(
      mobileSign({
        endpoints: { base: '/frontend/mobile', fetch: server.fetch },
        intent: { auth: true },
        presentation: 'qr',
        poll: { minMs: 1 },
      }),
    ).rejects.toSatisfy((e) => isImzoError(e, 'SERVER_STATUS') && e.status === -1);
  });
});
