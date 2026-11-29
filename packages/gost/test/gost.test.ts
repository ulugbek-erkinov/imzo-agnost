import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  crc32,
  crc32Hex,
  fromBase64,
  fromHex,
  OzDSt1106,
  ozdst1106Hex,
  toBase64,
  toBytes,
  toHex,
  utf8,
} from '../src/index.ts';

interface Vectors {
  text: { text: string; hash: string }[];
  bytes: { length: number; hash: string }[];
  utf8VsOfficialWebJs: { text: string; utf8Hash: string; officialWebJsHash: string };
  mobileCode: { siteId: string; documentId: string; challenge: string; code: string };
  crc32Hex: { hex: string; crc: string }[];
}

const vectors: Vectors = JSON.parse(
  readFileSync(new URL('../../../spec/vectors/ozdst1106.json', import.meta.url), 'utf8'),
);

const bigInput = (length: number): Uint8Array => {
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) out[i] = (i * 31 + 7) & 0xff;
  return out;
};

describe('ozdst1106', () => {
  it.each(vectors.text)('matches the official JS and Java for %j', ({ text, hash }) => {
    expect(ozdst1106Hex(text)).toBe(hash);
  });

  it('matches the reference for a 100 000 byte input', () => {
    const v = vectors.bytes[0] as { length: number; hash: string };
    expect(ozdst1106Hex(bigInput(v.length))).toBe(v.hash);
  });

  it('gives the same digest for any chunking of the input', () => {
    const data = bigInput(10_000);
    const whole = toHex(new OzDSt1106().update(data).digest());
    for (const size of [1, 7, 31, 32, 33, 64, 1000]) {
      const h = new OzDSt1106();
      for (let i = 0; i < data.length; i += size) h.update(data.subarray(i, i + size));
      expect(toHex(h.digest())).toBe(whole);
    }
  });

  it('hashes real UTF-8 bytes, like the Java sample (not the buggy web pkcs.js)', () => {
    const v = vectors.utf8VsOfficialWebJs;
    expect(ozdst1106Hex(v.text)).toBe(v.utf8Hash);
    expect(ozdst1106Hex(v.text)).not.toBe(v.officialWebJsHash);
  });

  it('refuses to be reused after digest()', () => {
    const h = new OzDSt1106();
    h.digest();
    expect(() => h.update(new Uint8Array(1))).toThrow(/after digest/);
    expect(() => h.digest()).toThrow(/twice/);
  });
});

describe('crc32', () => {
  it('builds the same deeplink code as the official e-imzo-mobile.js', () => {
    const { siteId, documentId, challenge, code } = vectors.mobileCode;
    const body = siteId + documentId + ozdst1106Hex(challenge);
    expect(body + crc32Hex(body)).toBe(code);
  });

  it.each(vectors.crc32Hex)('handles odd-length hex like the original: %j', ({ hex, crc }) => {
    expect(crc32Hex(hex)).toBe(crc);
  });

  it('computes the standard CRC-32 check value', () => {
    expect(crc32(utf8('123456789')).toString(16)).toBe('cbf43926');
  });
});

describe('encoding', () => {
  it('round-trips hex', () => {
    expect(toHex(fromHex('00ff10Ab'))).toBe('00ff10ab');
    expect(() => fromHex('abc')).toThrow(/odd/);
    expect(() => fromHex('zz')).toThrow(/invalid/);
  });

  it('round-trips Base64 for every padding length', () => {
    for (const s of ['', 'a', 'ab', 'abc', 'abcd', 'Imzo — ЭЦП']) {
      const b = utf8(s);
      const enc = toBase64(b);
      expect(enc).toBe(Buffer.from(b).toString('base64'));
      expect(toHex(fromBase64(enc))).toBe(toHex(b));
    }
  });

  it('rejects characters outside the standard Base64 alphabet', () => {
    expect(() => fromBase64('ab-_')).toThrow(/invalid|base64/i);
  });

  it('normalises every accepted input type', async () => {
    const expected = '68656c6c6f';
    expect(toHex(await toBytes('hello'))).toBe(expected);
    expect(toHex(await toBytes(utf8('hello').buffer as ArrayBuffer))).toBe(expected);
    expect(toHex(await toBytes(new DataView(utf8('hello').buffer)))).toBe(expected);
    expect(toHex(await toBytes(new Blob(['hello'])))).toBe(expected);
  });
});
