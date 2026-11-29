// server/routes/frontend/[...path].ts — forwards /frontend/* to e-imzo-server
import { createFrontendProxy } from '@imzokit/server/proxy';

const proxy = createFrontendProxy({ upstream: process.env.EIMZO_SERVER_URL! });

export default defineEventHandler((event) =>
  proxy(toWebRequest(event), getRequestIP(event, { xForwardedFor: true }) ?? ''),
);
