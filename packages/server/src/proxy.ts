import { forward, type ProxyOptions } from './forward.ts';

export {
  DEFAULT_FRONTEND_ROUTES,
  type ForwardRequest,
  type ForwardResponse,
  forward,
  type ProxyOptions,
} from './forward.ts';

/**
 * A Fetch API handler that forwards allowed `/frontend/*` routes to e-imzo-server.
 * Works in Hono, Next.js route handlers, Nuxt/Nitro, SvelteKit, Bun.serve and Deno.serve.
 *
 * @example Hono
 * const proxy = createFrontendProxy({ upstream: 'http://e-imzo-server:8080' });
 * app.all('/frontend/*', (c) => proxy(c.req.raw, c.req.header('x-real-ip') ?? ''));
 */
export function createFrontendProxy(
  options: ProxyOptions,
): (request: Request, clientIp: string) => Promise<Response> {
  return async (request, clientIp) => {
    const url = new URL(request.url);
    const body = request.method === 'POST' ? await request.text() : undefined;
    const out = await forward(
      {
        method: request.method,
        path: url.pathname,
        body,
        clientIp,
        host: request.headers.get('host') ?? url.host,
      },
      options,
    );
    return new Response(out.body, { status: out.status, headers: out.headers });
  };
}
