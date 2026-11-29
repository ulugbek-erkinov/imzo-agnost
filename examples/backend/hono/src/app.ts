import { createImzoHandlers, createImzoServer } from '@imzokit/server';
import { createFrontendProxy } from '@imzokit/server/proxy';
import { type Context, Hono } from 'hono';

export interface AppOptions {
  /** e-imzo-server on your private network. */
  upstream: string;
  /** Your site's domain, as registered for your E-IMZO API key. */
  host: string;
  /** How to read the client IP on your runtime (getConnInfo, CF-Connecting-IP, X-Real-IP...). */
  clientIp: (c: Context) => string;
}

/** The runtime-neutral app: the same code runs on Node, Bun, Deno and Cloudflare Workers. */
export function createApp({ upstream, host, clientIp }: AppOptions): Hono {
  const api = createImzoHandlers(createImzoServer({ baseUrl: upstream, host }));
  const proxy = createFrontendProxy({ upstream, host });
  const ctx = (c: Context) => ({ userIp: clientIp(c) });

  return (
    new Hono()
      // 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
      .all('/frontend/*', (c) => proxy(c.req.raw, clientIp(c)))
      // 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
      .post('/api/auth/login', async (c) => {
        const { status, body } = await api.login(await c.req.text(), ctx(c));
        return c.json(body, status);
      })
      // 3. Login with the E-IMZO mobile app (ID card): the body is { documentId }.
      .post('/api/auth/mobile', async (c) => {
        const { status, body } = await api.mobileLogin(
          await c.req.json().catch(() => ({})),
          ctx(c),
        );
        return c.json(body, status);
      })
      // 4. Verify a signed document: timestamp, verify, compare the signed bytes.
      .post('/api/documents/verify', async (c) => {
        const input = await c.req.json().catch(() => ({}));
        const { status, body } = await api.verifyDocument(input, ctx(c));
        return c.json(body, status);
      })
      .get('/api/health', async (c) => {
        const { status, body } = await api.health();
        return c.json(body, status);
      })
  );
}
