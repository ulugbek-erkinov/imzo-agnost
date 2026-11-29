import type { IncomingMessage, ServerResponse } from 'node:http';
import { forward, type ProxyOptions } from './forward.ts';

export { DEFAULT_FRONTEND_ROUTES, type ProxyOptions } from './forward.ts';

type Next = (error?: unknown) => void;
type Req = IncomingMessage & { ip?: string; body?: unknown; path?: string };

const readBody = async (req: Req): Promise<string> => {
  // Express body parsers may have consumed the stream already.
  if (typeof req.body === 'string') return req.body;
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    return new URLSearchParams(req.body as Record<string, string>).toString();
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
};

/**
 * Express / Connect middleware (also works with Fastify via @fastify/express and NestJS).
 * Requests for other paths go to `next()`.
 *
 * @example
 * app.use(imzoFrontendProxy({ upstream: 'http://e-imzo-server:8080' }));
 */
export function imzoFrontendProxy(
  options: ProxyOptions,
): (req: Req, res: ServerResponse, next: Next) => void {
  return (req, res, next) => {
    const path = (req.path ?? req.url ?? '').split('?')[0] ?? '';
    if (!path.includes('/frontend/')) return next();
    void handle(req, res, next, path, options);
  };
}

async function handle(
  req: Req,
  res: ServerResponse,
  next: Next,
  path: string,
  options: ProxyOptions,
): Promise<void> {
  try {
    const body = req.method === 'POST' ? await readBody(req) : undefined;
    const out = await forward(
      {
        method: req.method ?? 'GET',
        path,
        body,
        clientIp: req.ip ?? req.socket.remoteAddress ?? '',
        host: req.headers.host ?? '',
      },
      options,
    );
    if (out.status === 404) {
      next();
      return;
    }
    res.writeHead(out.status, out.headers).end(out.body);
  } catch (error) {
    next(error);
  }
}
