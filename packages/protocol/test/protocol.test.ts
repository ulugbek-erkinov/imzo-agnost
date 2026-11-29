import { describe, expect, it } from 'vitest';
import {
  AUTH_STATUS,
  describeStatus,
  ImzoError,
  isExpired,
  isImzoError,
  MANIFEST,
  MOBILE_BACKEND_STATUS,
  parseAlias,
  VERIFY_STATUS,
} from '../src/index.ts';

describe('manifest', () => {
  it('lists the 11 plugins and 43 methods of E-IMZO 6.3.7', () => {
    expect(Object.keys(MANIFEST)).toHaveLength(11);
    expect(Object.values(MANIFEST).reduce((n, p) => n + Object.keys(p).length, 0)).toBe(43);
    expect(MANIFEST.pkcs7?.create_pkcs7).toEqual(['data_64', 'id', 'detached']);
  });
});

describe('parseAlias', () => {
  const alias =
    'cn=ivanov ivan,name=ivan,surname=ivanov,o=ooo "romashka, plus",t=director,uid=400000000,' +
    '1.2.860.3.16.1.2=30000000000000,1.2.860.3.16.1.1=301234567,serialnumber=7700000,' +
    'validfrom=2022.09.16 12:21:38,validto=2024.09.16 23:59:59';

  it('extracts typed fields, keeps commas inside values, maps OIDs', () => {
    const c = parseAlias(alias);
    expect(c.cn).toBe('ivanov ivan');
    expect(c.organization).toBe('ooo "romashka, plus"');
    expect(c.pinfl).toBe('30000000000000');
    expect(c.tin).toBe('301234567');
    expect(c.uid).toBe('400000000');
    expect(c.title).toBe('director');
    expect(c.serialNumber).toBe('7700000');
    expect(c.validFrom?.toISOString()).toBe('2022-09-16T07:21:38.000Z');
    expect(c.validTo?.toISOString()).toBe('2024-09-16T18:59:59.000Z');
  });

  it('reports expiry relative to a given time', () => {
    const c = parseAlias(alias);
    expect(isExpired(c, new Date('2023-01-01T00:00:00Z'))).toBe(false);
    expect(isExpired(c, new Date('2025-01-01T00:00:00Z'))).toBe(true);
    expect(isExpired(parseAlias('cn=x'))).toBe(true);
  });
});

describe('status tables', () => {
  it('separates infrastructure failures from rejected signatures', () => {
    expect(describeStatus(AUTH_STATUS, -1).kind).toBe('infrastructure');
    expect(describeStatus(AUTH_STATUS, -10).kind).toBe('rejected');
    // -20 means different things per endpoint
    expect(describeStatus(AUTH_STATUS, -20).code).toBe('challenge_expired');
    expect(describeStatus(VERIFY_STATUS, -20).kind).toBe('infrastructure');
    expect(describeStatus(MOBILE_BACKEND_STATUS, -99).code).toBe('unexpected_or_digest_mismatch');
    expect(describeStatus(AUTH_STATUS, -1234).code).toBe('unknown_status');
  });
});

describe('ImzoError', () => {
  it('maps abort and timeout reasons', () => {
    expect(ImzoError.from(new DOMException('t', 'TimeoutError')).code).toBe('TIMEOUT');
    expect(ImzoError.from(new DOMException('a', 'AbortError')).code).toBe('ABORTED');
    const e = new ImzoError('EIMZO_FAILED', undefined, { reason: 'Неверный пароль' });
    expect(e.message).toBe('Неверный пароль');
    expect(isImzoError(e, 'EIMZO_FAILED')).toBe(true);
    expect(isImzoError(e, 'TIMEOUT')).toBe(false);
  });
});
