import type { ImzoOptions } from '@imzokit/core';

/**
 * Demo mode: open any example with `?mock` to sign with a fake key, no E-IMZO needed.
 * Run the backend against `npx imzokit mock-server`, which accepts the fake signatures.
 */
export const MOCK: boolean =
  typeof location !== 'undefined' && new URLSearchParams(location.search).has('mock');

/** Options for createImzo / ImzoProvider / createImzoPlugin / provideImzo. */
export async function imzoOptions(): Promise<ImzoOptions> {
  // Your backend proxies /frontend/* to e-imzo-server (see examples/backend).
  const mobile = '/frontend/mobile';
  if (!MOCK) return { mobile };
  // Loaded only in demo mode, so production bundles never contain the mock.
  const { fixtures, mockEimzo } = await import('@imzokit/testing');
  return { desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) }, mobile };
}
