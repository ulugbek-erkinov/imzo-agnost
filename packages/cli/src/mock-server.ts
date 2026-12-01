import { createServer, type IncomingMessage, type Server } from 'node:http';
import { type MockServerOptions, mockEimzoServer } from '@imzokit/testing';

export interface MockServerHandle {
  server: Server;
  url: string;
  close(): Promise<void>;
}

const readBody = async (req: IncomingMessage): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
};

/**
 * Serve the in-memory e-imzo-server from `@imzokit/testing` over real HTTP, so backends written
 * in any language can be developed and tested without the VPN, keys or the official jar.
 * Backend calls missing `Host` or `X-Real-IP` are logged as warnings, as the real server rejects them.
 */
export async function startMockServer(
  port: number,
  options: MockServerOptions & { log?: (line: string) => void; listen?: string } = {},
): Promise<MockServerHandle> {
  const mock = mockEimzoServer(options);
  const log = options.log ?? (() => {});
  const server = createServer((req, res) => {
    void (async () => {
      const path = (req.url ?? '/').split('?')[0] ?? '/';
      const body = await readBody(req);
      const missing = path.startsWith('/backend/')
        ? ['host', 'x-real-ip'].filter((h) => !req.headers[h])
        : [];
      log(`${req.method} ${path}${missing.length > 0 ? `  ⚠ missing ${missing.join(', ')}` : ''}`);
      const reply = await mock.fetch(`http://mock${path}`, {
        method: req.method ?? 'GET',
        ...(req.method === 'POST' ? { body } : {}),
      });
      res
        .writeHead(reply.status, {
          'content-type': reply.headers.get('content-type') ?? 'text/plain',
        })
        .end(await reply.text());
    })().catch((error: unknown) => {
      res.writeHead(500).end(String(error));
    });
  });
  const listen = options.listen ?? '127.0.0.1';
  await new Promise<void>((resolve) => server.listen(port, listen, resolve));
  const address = server.address();
  const actual = typeof address === 'object' && address ? address.port : port;
  return {
    server,
    url: `http://${listen === '0.0.0.0' ? '127.0.0.1' : listen}:${actual}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
