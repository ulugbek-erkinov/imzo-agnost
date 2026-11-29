import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { createApp } from './app.ts';

const IMZO_SERVER_URL = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
const PORT = Number(process.env.PORT ?? 3000);
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

const app = createApp({
  upstream: IMZO_SERVER_URL,
  host: process.env.IMZO_HOST ?? 'localhost',
  // Take X-Real-IP only from your own reverse proxy on this machine; anyone else could forge it.
  clientIp: (c) => {
    const remote = getConnInfo(c).remote.address ?? '';
    return LOOPBACK.has(remote) ? (c.req.header('x-real-ip') ?? remote) : remote;
  },
});

serve({ fetch: app.fetch, port: PORT, hostname: '127.0.0.1' }, () => {
  console.log(`Hono example on http://localhost:${PORT} → e-imzo-server ${IMZO_SERVER_URL}`);
});
