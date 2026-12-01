import { createImzoHandlers, createImzoServer } from '@imzokit/server';
import { createFrontendProxy } from '@imzokit/server/proxy';
import { getRequestIP, type H3Event, setResponseStatus } from 'h3';

const upstream = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
/** Your site's domain, exactly as registered for your E-IMZO API key. */
const host = process.env.IMZO_HOST ?? 'localhost';

/** Endpoint logic (login, mobile login, verify, health) mapped to HTTP statuses. */
export const imzo = createImzoHandlers(createImzoServer({ baseUrl: upstream, host }));

/** Forwards the allowlisted /frontend/* routes to e-imzo-server. */
export const imzoProxy = createFrontendProxy({ upstream, host });

/** The user's IP: X-Forwarded-For is trusted because Nitro runs behind your own proxy. */
export const userIp = (event: H3Event): string =>
  getRequestIP(event, { xForwardedFor: true }) ?? '127.0.0.1';

/** Copy a handler result into the response. */
export const reply = <T>(event: H3Event, { status, body }: { status: number; body: T }): T => {
  setResponseStatus(event, status);
  return body;
};
