import 'server-only';
import { createImzoHandlers, createImzoServer } from '@imzokit/server';
import { createFrontendProxy } from '@imzokit/server/proxy';

const upstream = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
/** Your site's domain, exactly as registered for your E-IMZO API key. */
const host = process.env.IMZO_HOST ?? 'localhost';

/** Endpoint logic (login, mobile login, verify, health) mapped to HTTP statuses. */
export const api = createImzoHandlers(createImzoServer({ baseUrl: upstream, host }));

/** Forwards the allowlisted /frontend/* routes to e-imzo-server. */
export const proxy = createFrontendProxy({ upstream, host });

/**
 * The user's IP for e-imzo-server. Next.js has no req.ip: behind your own nginx/Caddy take
 * X-Real-IP it sets; never trust these headers if the app is reachable without that proxy.
 */
export const clientIp = (request: Request): string =>
  request.headers.get('x-real-ip') ??
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
  '127.0.0.1';

/** Route handler for app/frontend/[...path]/route.ts: allowlisted routes only, else 404. */
export const frontendRoute = (request: Request): Promise<Response> =>
  proxy(request, clientIp(request));

/** Copy a handler result into a Response. */
export const json = ({ status, body }: { status: number; body: unknown }): Response =>
  Response.json(body, { status });
