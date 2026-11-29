import { createImzoServer } from '@imzokit/server';
import { mockPkcs7 } from '@imzokit/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type MockServerHandle, startMockServer } from '../src/mock-server.ts';

describe('mock-server', () => {
  let mock: MockServerHandle;
  const lines: string[] = [];
  beforeAll(async () => {
    mock = await startMockServer(0, { log: (line) => lines.push(line) });
  });
  afterAll(() => mock.close());

  it('serves the e-imzo-server API over HTTP', async () => {
    const eimzo = createImzoServer({ baseUrl: mock.url, host: 'example.uz' });
    const { challenge } = await eimzo.challenge();
    expect(challenge).toMatch(/^challenge-/);
    const auth = await eimzo.auth(mockPkcs7('pfx-key-1', btoa(challenge), false), {
      userIp: '10.0.0.1',
    });
    expect(auth.kind).toBe('ok');
    expect(lines).toContain('POST /backend/auth');
  });

  it('warns when a backend call lacks X-Real-IP', async () => {
    await fetch(`${mock.url}/backend/auth`, { method: 'POST', body: 'x' });
    expect(lines.at(-1)).toContain('missing x-real-ip');
  });
});
