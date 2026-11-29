import { fromBase64, toBase64 } from '@imzokit/gost';
import {
  AUTH_STATUS,
  describeStatus,
  ImzoError,
  MOBILE_BACKEND_STATUS,
  type Pkcs7Info,
  type StatusInfo,
  type SubjectCertificateInfo,
  VERIFY_STATUS,
  type VpnKeyInfo,
} from '@imzokit/protocol';
import { defaultHttpClient, type HttpClient } from './http.ts';

export interface ImzoServerOptions {
  /** e-imzo-server address on your private network, e.g. "http://e-imzo-server:8080". */
  baseUrl: string;
  /** Your site's domain. Sent as `Host`; e-imzo-server checks signatures against it. */
  host: string;
  /** Per-request timeout. Default 15 s. */
  timeoutMs?: number;
  /** Custom HTTP client (tests, special networking). */
  http?: HttpClient;
}

/** Per-request context. `userIp` is forwarded as `X-Real-IP`, as e-imzo-server requires. */
export interface RequestContext {
  userIp: string;
  signal?: AbortSignal;
}

/**
 * Result of a verification. `rejected` is a normal business outcome (bad signature, expired
 * certificate). `infrastructure` means the check could not run (VPN down): never log the user in
 * and never show it as "invalid signature"; retry later.
 */
export type Outcome<T> =
  | ({ kind: 'ok'; status: 1 } & T)
  | { kind: 'rejected' | 'infrastructure'; status: number; code: string; message: string };

interface Reply {
  status: number;
  message?: string | null;
  [key: string]: unknown;
}

export interface Health {
  ok: boolean;
  version: string | undefined;
  vpnKey: VpnKeyInfo | undefined;
  /** Days until the VPN key expires (negative if expired). */
  vpnKeyDaysLeft: number | undefined;
  warnings: string[];
}

const toOutcome = <T extends object>(
  table: Readonly<Record<number, StatusInfo>>,
  reply: Reply,
  data: () => T,
): Outcome<T> => {
  if (reply.status === 1) return { kind: 'ok', status: 1, ...data() };
  const info = describeStatus(table, reply.status);
  return {
    kind: info.kind === 'rejected' ? 'rejected' : 'infrastructure',
    status: reply.status,
    code: info.code,
    message: reply.message || info.message,
  };
};

/** "2027.09.30 13:53:00" or "2027-09-30 13:53:00" (Tashkent time). */
const parseServerDate = (s: string | undefined): Date | undefined => {
  if (!s) return undefined;
  const d = new Date(`${s.replace(/\./g, '-').replace(' ', 'T')}+05:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

/** Typed client for e-imzo-server. Create once and reuse. */
export class ImzoServer {
  readonly #baseUrl: string;
  readonly #host: string;
  readonly #timeoutMs: number;
  readonly #http: HttpClient;

  constructor(options: ImzoServerOptions) {
    this.#baseUrl = options.baseUrl.replace(/\/$/, '');
    this.#host = options.host;
    this.#timeoutMs = options.timeoutMs ?? 15_000;
    this.#http = options.http ?? defaultHttpClient;
  }

  /** Send one request and parse JSON. `userIp` becomes `X-Real-IP`. */
  async #json(
    method: 'GET' | 'POST',
    path: string,
    body?: string,
    ctx?: Partial<RequestContext>,
  ): Promise<Reply> {
    const timeout = AbortSignal.timeout(this.#timeoutMs);
    const signal = ctx?.signal ? AbortSignal.any([ctx.signal, timeout]) : timeout;
    const headers: Record<string, string> = { Host: this.#host, Accept: 'application/json' };
    if (ctx?.userIp) headers['X-Real-IP'] = ctx.userIp;
    if (body !== undefined) headers['Content-Type'] = 'application/x-www-form-urlencoded';
    const response = await this.#http({
      method,
      url: `${this.#baseUrl}${path}`,
      headers,
      ...(body === undefined ? {} : { body }),
      signal,
    });
    if (response.status !== 200) {
      throw new ImzoError(
        'NETWORK',
        `e-imzo-server ${path}: HTTP ${response.status} (see the e-imzo-server log)`,
        {
          status: response.status,
        },
      );
    }
    try {
      return JSON.parse(response.text) as Reply;
    } catch (error) {
      throw new ImzoError('INVALID_RESPONSE', `e-imzo-server ${path}: reply is not JSON`, {
        cause: error,
      });
    }
  }

  /** Like {@link #json} but the reply must carry a numeric `status`. */
  async #request(
    method: 'GET' | 'POST',
    path: string,
    body?: string,
    ctx?: Partial<RequestContext>,
  ): Promise<Reply> {
    const reply = await this.#json(method, path, body, ctx);
    if (typeof reply.status !== 'number')
      throw new ImzoError('INVALID_RESPONSE', `e-imzo-server ${path}: reply has no status`);
    return reply;
  }

  /** For calls where anything but success is unexpected. */
  async #expectOk(
    method: 'GET' | 'POST',
    path: string,
    body?: string,
    ctx?: Partial<RequestContext>,
  ): Promise<Reply> {
    const reply = await this.#request(method, path, body, ctx);
    if (reply.status !== 1) {
      throw new ImzoError(
        'SERVER_STATUS',
        `e-imzo-server ${path}: ${reply.message || `status ${reply.status}`}`,
        {
          status: reply.status,
          reason: reply.message ?? '',
        },
      );
    }
    return reply;
  }

  /** New random challenge for login. Never cache this response. */
  async challenge(signal?: AbortSignal): Promise<{ challenge: string; ttl: number }> {
    const reply = await this.#expectOk(
      'GET',
      '/frontend/challenge',
      undefined,
      signal ? { signal } : undefined,
    );
    return { challenge: String(reply.challenge), ttl: Number(reply.ttl) };
  }

  /** Verify a signed challenge and return who signed it. */
  async auth(
    pkcs7: string,
    ctx: RequestContext,
  ): Promise<Outcome<{ subject: SubjectCertificateInfo }>> {
    const reply = await this.#request('POST', '/backend/auth', pkcs7, ctx);
    return toOutcome(AUTH_STATUS, reply, () => ({
      subject: reply.subjectCertificateInfo as SubjectCertificateInfo,
    }));
  }

  /** Attach a trusted timestamp to a PKCS#7 (do this before archiving a signed document). */
  async timestamp(
    pkcs7: string,
    ctx: RequestContext,
  ): Promise<{ pkcs7: string; timestampedSigners: SubjectCertificateInfo[] }> {
    const reply = await this.#expectOk('POST', '/frontend/timestamp/pkcs7', pkcs7, ctx);
    return {
      pkcs7: String(reply.pkcs7b64),
      timestampedSigners: (reply.timestampedSignerList as SubjectCertificateInfo[]) ?? [],
    };
  }

  /** Verify an attached PKCS#7 and return the signed document bytes. */
  async verifyAttached(
    pkcs7: string,
    ctx: RequestContext,
  ): Promise<Outcome<{ info: Pkcs7Info; document: Uint8Array }>> {
    const reply = await this.#request('POST', '/backend/pkcs7/verify/attached', pkcs7, ctx);
    return toOutcome(VERIFY_STATUS, reply, () => {
      const info = reply.pkcs7Info as Pkcs7Info;
      return { info, document: fromBase64(info.documentBase64 ?? '') };
    });
  }

  /** Verify a detached PKCS#7 against the original bytes. */
  async verifyDetached(
    data: Uint8Array,
    pkcs7: string,
    ctx: RequestContext,
  ): Promise<Outcome<{ info: Pkcs7Info }>> {
    const reply = await this.#request(
      'POST',
      '/backend/pkcs7/verify/detached',
      `${toBase64(data)}|${pkcs7}`,
      ctx,
    );
    return toOutcome(VERIFY_STATUS, reply, () => ({ info: reply.pkcs7Info as Pkcs7Info }));
  }

  /** Build an attached PKCS#7 from the data and a detached PKCS#7. */
  async makeAttached(data: Uint8Array, pkcs7: string, ctx: RequestContext): Promise<string> {
    const reply = await this.#expectOk(
      'POST',
      '/frontend/pkcs7/make-attached',
      `${toBase64(data)}|${pkcs7}`,
      ctx,
    );
    return String(reply.pkcs7b64);
  }

  /** Merge two attached PKCS#7 of the same document into one with both signers. */
  async join(first: string, second: string, ctx: RequestContext): Promise<string> {
    const reply = await this.#expectOk('POST', '/frontend/pkcs7/join', `${first}|${second}`, ctx);
    return String(reply.pkcs7b64);
  }

  /**
   * The documented multi-signature procedure: verify each PKCS#7, compare its document with the
   * reference byte for byte, join one at a time and verify every intermediate result.
   */
  async joinAndVerify(
    signatures: readonly string[],
    reference: Uint8Array,
    ctx: RequestContext,
  ): Promise<Outcome<{ pkcs7: string; info: Pkcs7Info }>> {
    if (signatures.length === 0) throw new TypeError('joinAndVerify: no signatures');
    const check = async (pkcs7: string, label: string): Promise<Outcome<{ info: Pkcs7Info }>> => {
      const result = await this.verifyAttached(pkcs7, ctx);
      if (result.kind !== 'ok') return result;
      if (!equalBytes(result.document, reference)) {
        throw new ImzoError(
          'DOCUMENT_MISMATCH',
          `${label} signs a different document than the reference`,
        );
      }
      return { kind: 'ok', status: 1, info: result.info };
    };
    let joined = signatures[0] as string;
    let last = await check(joined, 'signature 1');
    for (let i = 1; i < signatures.length && last.kind === 'ok'; i++) {
      const next = signatures[i] as string;
      const own = await check(next, `signature ${i + 1}`);
      if (own.kind !== 'ok') return own;
      joined = await this.join(joined, next, ctx);
      last = await check(joined, `joined 1..${i + 1}`);
    }
    return last.kind === 'ok' ? { ...last, pkcs7: joined } : last;
  }

  /** Mobile ID-card flow, backend side. */
  readonly mobile: {
    authenticate(
      documentId: string,
      ctx: RequestContext,
    ): Promise<Outcome<{ subject: SubjectCertificateInfo }>>;
    verify(
      documentId: string,
      document: Uint8Array,
      ctx: RequestContext,
    ): Promise<
      Outcome<{
        subject: SubjectCertificateInfo;
        verification: Record<string, unknown>;
        pkcs7Attached: string;
      }>
    >;
  } = {
    authenticate: async (documentId, ctx) => {
      const reply = await this.#request(
        'GET',
        `/backend/mobile/authenticate/${encodeURIComponent(documentId)}`,
        undefined,
        ctx,
      );
      return toOutcome(MOBILE_BACKEND_STATUS, reply, () => ({
        subject: reply.subjectCertificateInfo as SubjectCertificateInfo,
      }));
    },
    verify: async (documentId, document, ctx) => {
      const body = new URLSearchParams({ documentId, document: toBase64(document) }).toString();
      const reply = await this.#request('POST', '/backend/mobile/verify', body, ctx);
      return toOutcome(MOBILE_BACKEND_STATUS, reply, () => ({
        subject: reply.subjectCertificateInfo as SubjectCertificateInfo,
        verification: (reply.verificationInfo as Record<string, unknown>) ?? {},
        pkcs7Attached: String(reply.pkcs7Attached),
      }));
    },
  };

  /** `/ping`: checks the VPN connection end to end. */
  async ping(): Promise<{ serverDateTime: string; yourIP: string; vpnKeyInfo: VpnKeyInfo }> {
    return (await this.#json('GET', '/ping')) as unknown as {
      serverDateTime: string;
      yourIP: string;
      vpnKeyInfo: VpnKeyInfo;
    };
  }

  /** `/info`: version, local time, VPN key and trusted roots. */
  async info(): Promise<{
    version: string;
    serverTime: string;
    vpnKeyInfo: VpnKeyInfo;
    trustedCertificates: unknown[];
  }> {
    return (await this.#json('GET', '/info')) as unknown as {
      version: string;
      serverTime: string;
      vpnKeyInfo: VpnKeyInfo;
      trustedCertificates: unknown[];
    };
  }

  /** Readiness probe for monitoring: VPN reachable, key not expiring within `warnDays`. */
  async health(warnDays = 30): Promise<Health> {
    const warnings: string[] = [];
    try {
      const [ping, info] = await Promise.all([this.ping(), this.info()]);
      const validTo = parseServerDate(info.vpnKeyInfo?.validTo ?? ping.vpnKeyInfo?.validTo);
      const daysLeft = validTo
        ? Math.floor((validTo.getTime() - Date.now()) / 86_400_000)
        : undefined;
      if (daysLeft !== undefined && daysLeft < warnDays)
        warnings.push(`VPN key expires in ${daysLeft} days`);
      return {
        ok: daysLeft === undefined || daysLeft >= 0,
        version: info.version,
        vpnKey: info.vpnKeyInfo,
        vpnKeyDaysLeft: daysLeft,
        warnings,
      };
    } catch (error) {
      warnings.push(error instanceof Error ? error.message : String(error));
      return {
        ok: false,
        version: undefined,
        vpnKey: undefined,
        vpnKeyDaysLeft: undefined,
        warnings,
      };
    }
  }
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Create a client. See {@link ImzoServer}. */
export function createImzoServer(options: ImzoServerOptions): ImzoServer {
  return new ImzoServer(options);
}
