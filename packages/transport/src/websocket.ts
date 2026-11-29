import { type EimzoReply, ImzoError } from '@imzokit/protocol';
import { loopbackPermission } from './permission.ts';
import { deadline } from './timeout.ts';
import type { Frame, SendOptions, Transport } from './types.ts';

export const EIMZO_PORTS = { secure: 64443, plain: 64646 } as const;
const PATH = '/service/cryptapi';

/**
 * The local E-IMZO endpoint: `wss://127.0.0.1:64443` on HTTPS pages, `ws://127.0.0.1:64646` on
 * HTTP pages and outside the browser (Node, Electron main), where E-IMZO's TLS certificate is not trusted.
 */
export function defaultUrl(protocol: string | undefined = globalThis.location?.protocol): string {
  return protocol === 'https:'
    ? `wss://127.0.0.1:${EIMZO_PORTS.secure}${PATH}`
    : `ws://127.0.0.1:${EIMZO_PORTS.plain}${PATH}`;
}

export interface WebSocketTransportOptions {
  url?: string;
  /** WebSocket implementation. Defaults to the global one (browsers, Node 22+, Bun, Deno). */
  WebSocket?: typeof WebSocket;
}

/**
 * One short-lived socket per call, exactly like the official CAPIWS: open, send one frame,
 * read one reply, close. Adds timeouts, cancellation and typed errors.
 */
export function webSocketTransport(options: WebSocketTransportOptions = {}): Transport {
  const url = options.url ?? defaultUrl();
  const Impl = options.WebSocket ?? globalThis.WebSocket;

  return {
    kind: 'websocket',
    send(frame: Frame, sendOptions?: SendOptions): Promise<EimzoReply> {
      if (!Impl)
        return Promise.reject(new ImzoError('NOT_RUNNING', 'This runtime has no WebSocket'));
      const signal = deadline(frame, sendOptions);
      if (signal.aborted) return Promise.reject(ImzoError.from(signal.reason));

      const { promise, resolve, reject } = Promise.withResolvers<EimzoReply>();
      let opened = false;
      let settled = false;
      let socket: WebSocket;

      const finish = (outcome: () => void): void => {
        if (settled) return;
        settled = true;
        signal.removeEventListener('abort', onAbort);
        if (socket.readyState === socket.OPEN || socket.readyState === socket.CONNECTING)
          socket.close(1000);
        outcome();
      };
      const onAbort = (): void => finish(() => reject(ImzoError.from(signal.reason)));

      try {
        socket = new Impl(url);
      } catch (error) {
        return Promise.reject(
          new ImzoError('NOT_RUNNING', 'Could not open the E-IMZO socket', { cause: error }),
        );
      }
      signal.addEventListener('abort', onAbort, { once: true });

      socket.addEventListener('open', () => {
        opened = true;
        socket.send(JSON.stringify(frame));
      });
      socket.addEventListener('message', (event: MessageEvent) => {
        try {
          const reply = JSON.parse(String(event.data)) as EimzoReply;
          finish(() => resolve(reply));
        } catch (error) {
          finish(() =>
            reject(new ImzoError('INVALID_RESPONSE', 'E-IMZO sent invalid JSON', { cause: error })),
          );
        }
      });
      /**
       * Browsers fire `error` then `close` on a refused connection; Node's WebSocket fires only
       * `error` and stays CONNECTING. Both paths end here, once.
       */
      const onFailure = (code: number | undefined): void => {
        if (settled) return;
        if (opened) {
          finish(() =>
            reject(
              new ImzoError('INVALID_RESPONSE', `E-IMZO closed the socket (code ${code ?? '?'})`),
            ),
          );
          return;
        }
        // Never connected: either E-IMZO is not running or the browser blocked loopback access.
        finish(() => undefined);
        void loopbackPermission().then((state) =>
          reject(
            state === 'denied'
              ? new ImzoError(
                  'PERMISSION_DENIED',
                  'The browser blocked access to E-IMZO on 127.0.0.1 (Local Network Access)',
                )
              : new ImzoError('NOT_RUNNING', 'E-IMZO is not running on this computer', {
                  cause: code,
                }),
          ),
        );
      };
      socket.addEventListener('error', () => onFailure(undefined));
      socket.addEventListener('close', (event: CloseEvent) => onFailure(event.code));
      return promise;
    },
  };
}
