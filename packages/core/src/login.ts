import type { KeyRef, SignOptions } from '@imzokit/desktop';
import type { MobileEvent, MobileSessionOptions } from '@imzokit/mobile';
import { ImzoError } from '@imzokit/protocol';
import type { ImzoStore } from './store.ts';

/** Your backend's URLs. The defaults match the ImzoKit examples and `@imzokit/server` handlers. */
export interface LoginEndpoints {
  /** Proxy to e-imzo-server's challenge. Default `/frontend/challenge`. */
  challenge?: string;
  /** Receives the PKCS#7 (text/plain). Default `/api/auth/login`. */
  login?: string;
  /** Receives `{ documentId }` after the ID-card flow. Default `/api/auth/mobile`. */
  mobileLogin?: string;
  fetch?: typeof fetch;
  headers?: Record<string, string>;
  /** Default `same-origin`, so session cookies set by your backend are kept. */
  credentials?: RequestCredentials;
}

/** What to log in with: a desktop key, or the E-IMZO mobile app. */
export type LoginTarget = KeyRef | 'mobile';

export interface LoginOptions {
  /** Desktop signing options (timeout, abort). */
  sign?: SignOptions;
  /** Mobile session options (presentation, timeout, abort). */
  mobile?: Omit<MobileSessionOptions, 'endpoints' | 'intent'>;
  /** Mobile progress: QR code, deeplink, waiting. */
  onEvent?: (event: MobileEvent) => void;
}

/** The login flow, end to end: challenge, sign, send to your backend, return its JSON. */
export interface Login<U> {
  (target: LoginTarget, options?: LoginOptions): Promise<U>;
}

const readError = async (response: Response): Promise<ImzoError> => {
  let message = `HTTP ${response.status}`;
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    message = body.error?.message ?? message;
  } catch {
    // keep the status line
  }
  return new ImzoError('SERVER_STATUS', message, { status: response.status, reason: message });
};

/**
 * Build the login flow for a store. `U` is what your backend returns on success.
 *
 * @example
 * const login = createLogin<{ user: Person }>(store);
 * const { user } = await login(key);        // desktop key
 * const { user } = await login('mobile', { onEvent: showQr });
 */
export function createLogin<U = unknown>(
  store: ImzoStore,
  endpoints: LoginEndpoints = {},
): Login<U> {
  const http = endpoints.fetch ?? ((input, init) => fetch(input, init));
  const credentials = endpoints.credentials ?? 'same-origin';
  const headers = endpoints.headers ?? {};

  const post = async (url: string, body: string, type: string): Promise<U> => {
    const response = await http(url, {
      method: 'POST',
      body,
      credentials,
      headers: { ...headers, 'content-type': type },
    });
    if (!response.ok) throw await readError(response);
    return (await response.json()) as U;
  };

  const challenge = async (): Promise<string> => {
    const response = await http(endpoints.challenge ?? '/frontend/challenge', {
      credentials,
      headers,
      cache: 'no-store',
    });
    if (!response.ok) throw await readError(response);
    const reply = (await response.json()) as {
      status?: number;
      challenge?: string;
      message?: string;
    };
    if (reply.status !== 1 || !reply.challenge) {
      throw new ImzoError(
        'SERVER_STATUS',
        reply.message ?? 'No challenge from e-imzo-server',
        reply.status === undefined ? {} : { status: reply.status },
      );
    }
    return reply.challenge;
  };

  return async (target, options = {}) => {
    if (target === 'mobile') {
      const done = await store.mobileSign({ auth: true }, options.onEvent, options.mobile);
      return post(
        endpoints.mobileLogin ?? '/api/auth/mobile',
        JSON.stringify({ documentId: done.documentId }),
        'application/json',
      );
    }
    const { pkcs7 } = await store.sign(target, await challenge(), options.sign);
    return post(endpoints.login ?? '/api/auth/login', pkcs7, 'text/plain');
  };
}
