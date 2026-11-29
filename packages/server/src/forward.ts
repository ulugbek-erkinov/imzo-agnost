import { defaultHttpClient, type HttpClient } from './http.ts';

/**
 * Public e-imzo-server routes a browser or phone may reach. `/backend/*` is never forwarded.
 * `/frontend/mobile/upload` is how the E-IMZO ID-CARD service delivers signatures, so it must be
 * reachable at exactly https://<your-domain>/frontend/mobile/upload.
 */
export const DEFAULT_FRONTEND_ROUTES: readonly string[] = [
  '/frontend/challenge',
  '/frontend/timestamp/pkcs7',
  '/frontend/mobile/auth',
  '/frontend/mobile/sign',
  '/frontend/mobile/status',
  '/frontend/mobile/upload',
];

export interface ProxyOptions {
  /** e-imzo-server base URL on your private network. */
  upstream: string;
  /** Forwarded as Host. Default: the Host of the incoming request. */
  host?: string;
  /** Routes to forward. Default {@link DEFAULT_FRONTEND_ROUTES}. Add `/frontend/pkcs7/join` only if you need it from the browser. */
  routes?: readonly string[];
  http?: HttpClient;
  timeoutMs?: number;
}

export interface ForwardRequest {
  method: string;
  /** Incoming path; it must end with one of the allowed routes (so you may mount under a prefix). */
  path: string;
  body: string | undefined;
  clientIp: string;
  host: string;
}

export interface ForwardResponse {
  status: number;
  body: string;
  headers: Record<string, string>;
}

const UNAVAILABLE = JSON.stringify({ status: -1, message: 'e-imzo-server is unavailable' });

/** Framework-neutral core shared by every proxy adapter. */
export async function forward(
  request: ForwardRequest,
  options: ProxyOptions,
): Promise<ForwardResponse> {
  const routes = options.routes ?? DEFAULT_FRONTEND_ROUTES;
  const route = routes.find((r) => request.path === r || request.path.endsWith(r));
  const method = request.method.toUpperCase();
  if (!route || (method !== 'GET' && method !== 'POST')) {
    return { status: 404, body: 'Not found', headers: { 'content-type': 'text/plain' } };
  }
  const http = options.http ?? defaultHttpClient;
  const headers: Record<string, string> = {
    Host: options.host ?? request.host,
    'X-Real-IP': request.clientIp,
    Accept: 'application/json',
  };
  if (request.body !== undefined && request.body !== '')
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
  // Challenges and statuses must never be cached by browsers or CDNs.
  const json = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  try {
    const upstream = await http({
      method,
      url: `${options.upstream.replace(/\/$/, '')}${route}`,
      headers,
      ...(request.body ? { body: request.body } : {}),
      signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
    });
    return { status: upstream.status, body: upstream.text, headers: json };
  } catch {
    // Unreachable or too slow: an outage (503) in e-imzo-server's own reply shape, never a 500.
    return { status: 503, body: UNAVAILABLE, headers: json };
  }
}
