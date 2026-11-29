import { ImzoError } from '@imzokit/protocol';

export interface HttpRequest {
  method: 'GET' | 'POST';
  url: string;
  headers: Record<string, string>;
  body?: string;
  signal: AbortSignal;
}

export interface HttpResponse {
  status: number;
  text: string;
}

/** Sends one HTTP request. Swap it in tests or on platforms with special networking. */
export type HttpClient = (request: HttpRequest) => Promise<HttpResponse>;

/**
 * Default client. e-imzo-server reads the `Host` header, which `fetch` is not allowed to set,
 * so on Node, Bun and Deno this uses `node:http(s)` (imported lazily, so edge bundles never load it).
 * Elsewhere it falls back to `fetch` and `Host` is whatever the URL says.
 */
export const defaultHttpClient: HttpClient = async (request) => {
  const hasNodeHttp =
    typeof (globalThis as { process?: { versions?: { node?: string } } }).process?.versions
      ?.node === 'string';
  return hasNodeHttp ? nodeRequest(request) : fetchRequest(request);
};

async function fetchRequest(request: HttpRequest): Promise<HttpResponse> {
  try {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body ?? null,
      signal: request.signal,
    });
    return { status: response.status, text: await response.text() };
  } catch (error) {
    throw request.signal.aborted
      ? ImzoError.from(request.signal.reason)
      : new ImzoError('NETWORK', `${request.method} ${request.url} failed`, { cause: error });
  }
}

async function nodeRequest(request: HttpRequest): Promise<HttpResponse> {
  const url = new URL(request.url);
  const { request: send } =
    url.protocol === 'https:' ? await import('node:https') : await import('node:http');
  return new Promise((resolve, reject) => {
    const req = send(
      url,
      { method: request.method, headers: request.headers, signal: request.signal },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () =>
          resolve({ status: res.statusCode ?? 0, text: Buffer.concat(chunks).toString('utf8') }),
        );
        res.on('error', reject);
      },
    );
    req.on('error', (error) =>
      reject(
        request.signal.aborted
          ? ImzoError.from(request.signal.reason)
          : new ImzoError('NETWORK', `${request.method} ${request.url} failed`, { cause: error }),
      ),
    );
    if (request.body !== undefined) req.write(request.body);
    req.end();
  });
}
