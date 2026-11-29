import { type EimzoReply, ImzoError } from '@imzokit/protocol';
import { deadline } from './timeout.ts';
import type { Frame, SendOptions, Transport } from './types.ts';

type Callback = (event: unknown, data: EimzoReply) => void;
type ErrorCallback = (error?: unknown) => void;

/** The object the E-IMZO browser extension injects as `window.EIMZOEXT`. */
export interface EimzoExtension {
  callFunction(frame: Frame, onSuccess: Callback, onError?: ErrorCallback): void;
  version(onSuccess: Callback, onError?: ErrorCallback): void;
  apidoc(onSuccess: Callback, onError?: ErrorCallback): void;
  apikey(domainAndKey: readonly string[], onSuccess: Callback, onError?: ErrorCallback): void;
}

/** The injected extension, if present. */
export function findExtension(): EimzoExtension | undefined {
  return (globalThis as { EIMZOEXT?: EimzoExtension }).EIMZOEXT;
}

/** Transport over the E-IMZO browser extension's callback API. */
export function extensionTransport(ext: EimzoExtension): Transport {
  const dispatch = (frame: Frame, ok: Callback, fail: ErrorCallback): void => {
    switch (frame.name) {
      case 'version':
        if (!frame.plugin) return ext.version(ok, fail);
        break;
      case 'apidoc':
        if (!frame.plugin) return ext.apidoc(ok, fail);
        break;
      case 'apikey':
        if (!frame.plugin) return ext.apikey((frame.arguments ?? []) as string[], ok, fail);
        break;
    }
    ext.callFunction(frame, ok, fail);
  };

  return {
    kind: 'extension',
    send(frame: Frame, options?: SendOptions): Promise<EimzoReply> {
      const signal = deadline(frame, options);
      const { promise, resolve, reject } = Promise.withResolvers<EimzoReply>();
      const onAbort = (): void => reject(ImzoError.from(signal.reason));
      signal.addEventListener('abort', onAbort, { once: true });
      const done = (): void => signal.removeEventListener('abort', onAbort);
      dispatch(
        frame,
        (_event, data) => {
          done();
          resolve(data);
        },
        (error) => {
          done();
          reject(
            new ImzoError('NOT_RUNNING', 'The E-IMZO extension reported an error', {
              cause: error,
            }),
          );
        },
      );
      return promise;
    },
  };
}
