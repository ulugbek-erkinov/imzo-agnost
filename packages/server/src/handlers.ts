import { equalBytes, fromBase64 } from '@imzokit/gost';
import { ImzoError } from '@imzokit/protocol';
import type { Health, ImzoServer, Outcome, RequestContext } from './client.ts';
import { type Person, personOf } from './person.ts';

/** A signer of a verified document. */
export interface Signer extends Person {
  serialNumber: string;
  signingTime: string;
}

export interface ApiError {
  error: { code: string; message: string };
}

/** What to send back: an HTTP status and a JSON body. Frameworks only copy these two fields. */
export type ApiResult<T> = { status: 200; body: T } | { status: 400 | 401 | 503; body: ApiError };

export interface ImzoHandlers {
  /** `POST /api/auth/login`, body = PKCS#7 of the challenge from `/frontend/challenge`. */
  login(pkcs7: unknown, ctx: RequestContext): Promise<ApiResult<{ user: Person }>>;
  /** `POST /api/auth/mobile`, body = `{ documentId }` from `/frontend/mobile/auth`. */
  mobileLogin(body: unknown, ctx: RequestContext): Promise<ApiResult<{ user: Person }>>;
  /**
   * `POST /api/documents/verify`, body = `{ document, pkcs7 }` (both Base64). Timestamps the
   * PKCS#7, verifies it and checks that it signs exactly `document`. In a real app take the
   * expected bytes from your own storage, not from the client.
   */
  verifyDocument(
    body: unknown,
    ctx: RequestContext,
  ): Promise<ApiResult<{ pkcs7: string; signers: Signer[] }>>;
  /** `GET /api/health`: 200 when e-imzo-server and its VPN key are fine, else 503. */
  health(): Promise<ApiResult<Health>>;
}

const error = (status: 400 | 401 | 503, code: string, message: string): ApiResult<never> => ({
  status,
  body: { error: { code, message } },
});

const fromOutcome = (outcome: Exclude<Outcome<object>, { kind: 'ok' }>, rejected: 400 | 401) =>
  error(outcome.kind === 'rejected' ? rejected : 503, outcome.code, outcome.message);

const field = (body: unknown, name: string): string | undefined => {
  const value = (body as Record<string, unknown> | null | undefined)?.[name];
  return typeof value === 'string' && value !== '' ? value : undefined;
};

/** Network failures and odd replies are infrastructure problems: 503, never "invalid signature". */
const guard = async <T>(run: () => Promise<ApiResult<T>>): Promise<ApiResult<T>> => {
  try {
    return await run();
  } catch (cause) {
    const e = ImzoError.from(cause);
    return error(503, e.code, e.message);
  }
};

/**
 * Framework-neutral endpoint logic for the ImzoKit example contract. Each method validates input,
 * calls e-imzo-server and maps the outcome to an HTTP status. Wire them to any router.
 *
 * @example Express
 * const api = createImzoHandlers(eimzo);
 * app.post('/api/auth/login', express.text({ type: '*\/*' }), async (req, res) => {
 *   const { status, body } = await api.login(req.body, { userIp: req.ip ?? '' });
 *   res.status(status).json(body);
 * });
 */
export function createImzoHandlers(eimzo: ImzoServer): ImzoHandlers {
  return {
    login: (pkcs7, ctx) =>
      guard(async () => {
        const value = typeof pkcs7 === 'string' ? pkcs7.trim() : '';
        if (!value)
          return error(400, 'BAD_REQUEST', 'Send the PKCS#7 of the challenge as the body');
        const result = await eimzo.auth(value, ctx);
        if (result.kind !== 'ok') return fromOutcome(result, 401);
        return { status: 200, body: { user: personOf(result.subject.subjectName) } };
      }),

    mobileLogin: (body, ctx) =>
      guard(async () => {
        const documentId = field(body, 'documentId');
        if (!documentId) return error(400, 'BAD_REQUEST', 'documentId is required');
        const result = await eimzo.mobile.authenticate(documentId, ctx);
        if (result.kind !== 'ok') return fromOutcome(result, 401);
        return { status: 200, body: { user: personOf(result.subject.subjectName) } };
      }),

    verifyDocument: (body, ctx) =>
      guard(async () => {
        const document = field(body, 'document');
        const pkcs7 = field(body, 'pkcs7');
        if (!document || !pkcs7)
          return error(400, 'BAD_REQUEST', 'document and pkcs7 (Base64) are required');
        const stamped = await eimzo.timestamp(pkcs7, ctx);
        const result = await eimzo.verifyAttached(stamped.pkcs7, ctx);
        if (result.kind !== 'ok') return fromOutcome(result, 400);
        if (!equalBytes(fromBase64(document), result.document))
          return error(400, 'DOCUMENT_MISMATCH', 'The signature covers a different document');
        const signers = result.info.signers.map((s) => ({
          ...personOf(s.certificate[0]?.subjectInfo ?? {}),
          serialNumber: s.signerId.subjectSerialNumber,
          signingTime: s.signingTime,
        }));
        return { status: 200, body: { pkcs7: stamped.pkcs7, signers } };
      }),

    health: async () => {
      const health = await eimzo.health();
      return health.ok
        ? { status: 200, body: health }
        : error(503, 'UNHEALTHY', health.warnings.join('; ') || 'e-imzo-server is unavailable');
    },
  };
}
