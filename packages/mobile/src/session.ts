import type { BytesLike } from '@imzokit/gost';
import { describeStatus, ImzoError, MOBILE_FRONTEND_STATUS } from '@imzokit/protocol';
import { buildMobileCode, deeplinkUrl, hashForMobile, isMobileDevice } from './code.ts';
import { encodeQr, qrToSvg } from './qr.ts';

export interface MobileEndpoints {
  /** Your proxy to e-imzo-server's `/frontend/mobile`, e.g. "/frontend/mobile" or an absolute URL. */
  base: string;
  /** Custom fetch (React Native, tests, auth headers). Defaults to the global fetch. */
  fetch?: typeof fetch;
  headers?: HeadersInit;
  credentials?: RequestCredentials;
}

/** Login (the phone signs a server challenge) or signing your document. */
export type MobileIntent = { auth: true } | { sign: BytesLike };

export interface MobileSessionOptions {
  endpoints: MobileEndpoints | string;
  intent: MobileIntent;
  /** `auto` = deeplink on phones, QR on desktops. */
  presentation?: 'auto' | 'qr' | 'deeplink';
  /** Give up after this long. Default 120 s (the official demo waits about 100 s). */
  timeoutMs?: number;
  /** First and maximum polling interval. Default 1 s growing to 3 s. */
  poll?: { minMs?: number; maxMs?: number };
  signal?: AbortSignal;
}

export type MobileEvent =
  | { type: 'created'; siteId: string; documentId: string }
  | { type: 'qr'; code: string; hash: string; svg: string }
  | { type: 'deeplink'; code: string; hash: string; url: string }
  | { type: 'waiting'; attempt: number; remainingMs: number }
  | { type: 'done'; siteId: string; documentId: string };

export type MobileDone = Extract<MobileEvent, { type: 'done' }>;

interface CreateReply {
  status: number;
  message?: string | null;
  siteId?: string;
  documentId?: string;
  /** Spelled this way by e-imzo-server. */
  challange?: string;
}

async function post<T>(
  endpoints: MobileEndpoints,
  path: string,
  body: URLSearchParams | undefined,
  signal: AbortSignal,
): Promise<T> {
  const doFetch = endpoints.fetch ?? globalThis.fetch;
  let response: Response;
  try {
    response = await doFetch(`${endpoints.base.replace(/\/$/, '')}/${path}`, {
      method: 'POST',
      body: body ?? null,
      headers: endpoints.headers ?? {},
      credentials: endpoints.credentials ?? 'same-origin',
      signal,
    });
  } catch (error) {
    throw signal.aborted
      ? ImzoError.from(signal.reason)
      : new ImzoError('NETWORK', `POST ${path} failed`, { cause: error });
  }
  if (!response.ok)
    throw new ImzoError('NETWORK', `POST ${path}: HTTP ${response.status}`, {
      status: response.status,
    });
  return (await response.json()) as T;
}

/** Wait, but wake up early when the tab becomes visible again (the user returns from E-IMZO). */
function nap(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = globalThis.document as Document | undefined;
    const done = (): void => {
      clearTimeout(timer);
      doc?.removeEventListener('visibilitychange', onVisible);
      signal.removeEventListener('abort', onAbort);
    };
    const onVisible = (): void => {
      if (doc?.visibilityState === 'visible') {
        done();
        resolve();
      }
    };
    const onAbort = (): void => {
      done();
      reject(ImzoError.from(signal.reason));
    };
    const timer = setTimeout(() => {
      done();
      resolve();
    }, ms);
    doc?.addEventListener('visibilitychange', onVisible);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Run one E-IMZO ID-CARD session and stream its progress.
 * Finish on your backend with `/backend/mobile/authenticate/{documentId}` or `/backend/mobile/verify`.
 *
 * @example
 * for await (const e of mobileSession({ endpoints: '/frontend/mobile', intent: { auth: true } })) {
 *   if (e.type === 'qr') qrBox.innerHTML = e.svg;
 *   if (e.type === 'done') await api.finishLogin(e.documentId);
 * }
 */
export async function* mobileSession(
  options: MobileSessionOptions,
): AsyncGenerator<MobileEvent, MobileDone> {
  const endpoints =
    typeof options.endpoints === 'string' ? { base: options.endpoints } : options.endpoints;
  const timeoutMs = options.timeoutMs ?? 120_000;
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  const minMs = options.poll?.minMs ?? 1000;
  const maxMs = options.poll?.maxMs ?? 3000;

  try {
    const isAuth = 'auth' in options.intent;
    const created = await post<CreateReply>(endpoints, isAuth ? 'auth' : 'sign', undefined, signal);
    if (created.status !== 1 || !created.siteId || !created.documentId) {
      throw new ImzoError(
        'SERVER_STATUS',
        created.message ?? describeStatus(MOBILE_FRONTEND_STATUS, created.status).message,
        {
          status: created.status,
        },
      );
    }
    const { siteId, documentId } = created;
    yield { type: 'created', siteId, documentId };

    const toHash: BytesLike =
      'sign' in options.intent ? options.intent.sign : (created.challange ?? '');
    const hash = await hashForMobile(toHash);
    const code = buildMobileCode(siteId, documentId, hash);
    const presentation = options.presentation ?? 'auto';
    if (presentation === 'deeplink' || (presentation === 'auto' && isMobileDevice())) {
      yield { type: 'deeplink', code, hash, url: deeplinkUrl(code) };
    } else {
      yield { type: 'qr', code, hash, svg: qrToSvg(encodeQr(code), { title: 'E-IMZO QR' }) };
    }

    const started = Date.now();
    for (
      let attempt = 1, wait = minMs;
      ;
      attempt++, wait = Math.min(maxMs, Math.round(wait * 1.5))
    ) {
      const { status, message } = await post<{ status: number; message?: string | null }>(
        endpoints,
        'status',
        new URLSearchParams({ documentId }),
        signal,
      );
      if (status === 1) {
        const done: MobileDone = { type: 'done', siteId, documentId };
        yield done;
        return done;
      }
      if (status !== 2) {
        const info = describeStatus(MOBILE_FRONTEND_STATUS, status);
        throw new ImzoError(
          status === -2 ? 'MOBILE_EXPIRED' : 'SERVER_STATUS',
          message ?? info.message,
          { status },
        );
      }
      yield {
        type: 'waiting',
        attempt,
        remainingMs: Math.max(0, timeoutMs - (Date.now() - started)),
      };
      await nap(wait, signal);
    }
  } catch (error) {
    if (timeout.aborted)
      throw new ImzoError('MOBILE_EXPIRED', 'The phone did not sign in time', { cause: error });
    throw ImzoError.from(error);
  }
}

/** Run a session to the end; `onEvent` receives the QR / deeplink / waiting events. */
export async function mobileSign(
  options: MobileSessionOptions,
  onEvent?: (event: MobileEvent) => void,
): Promise<MobileDone> {
  const session = mobileSession(options);
  for (;;) {
    const step = await session.next();
    if (step.done) return step.value;
    onEvent?.(step.value);
  }
}
