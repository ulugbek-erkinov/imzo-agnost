import { fromBase64, toBase64 } from '@imzokit/gost';
import type { Pkcs7Info, SubjectCertificateInfo } from '@imzokit/protocol';
import { readMockPkcs7 } from './eimzo.ts';

export interface RecordedRequest {
  method: string;
  path: string;
  body: string;
  headers: Headers;
}

export interface MockServerOptions {
  siteId?: string;
  /** How many `/frontend/mobile/status` polls answer 2 (pending) before 1. Default 1. */
  pendingPolls?: number;
  /** Force a status per endpoint path, e.g. `{ '/backend/auth': -1 }` to simulate a VPN outage. */
  statuses?: Readonly<Record<string, number>>;
  subject?: SubjectCertificateInfo;
}

export interface MockServer {
  /** Pass as `fetch` to `@imzokit/server` or `@imzokit/mobile`. Matches by path suffix, any base URL. */
  fetch: typeof fetch;
  readonly requests: RecordedRequest[];
}

export const MOCK_SUBJECT: SubjectCertificateInfo = {
  serialNumber: '7700001',
  subjectName: { CN: 'IVANOV IVAN', UID: '400000000', '1.2.860.3.16.1.2': '30000000000000' },
  validFrom: '2026-01-01 00:00:00',
  validTo: '2028-01-01 23:59:59',
};

const json = (body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

/** Signers for a mock PKCS#7 (see `mockPkcs7`); one signer per call. */
const signersOf = (pkcs7: string, subject: SubjectCertificateInfo): Pkcs7Info['signers'] => {
  readMockPkcs7(pkcs7);
  return [
    {
      signerId: {
        issuer: 'CN=TestCA,O=test.e-imzo.uz',
        subjectSerialNumber: subject.serialNumber,
      },
      signingTime: '2026-11-29 12:00:00',
      signature: '00',
      digest: '00',
      certificate: [
        {
          subjectInfo: subject.subjectName,
          issuerInfo: { CN: 'TestCA', O: 'test.e-imzo.uz' },
          serialNumber: subject.serialNumber,
          subjectName: Object.entries(subject.subjectName)
            .map(([k, v]) => `${k}=${v}`)
            .join(','),
          issuerName: 'CN=TestCA,O=test.e-imzo.uz',
          validFrom: subject.validFrom,
          validTo: subject.validTo,
        },
      ],
      verified: true,
      certificateVerified: true,
      certificateValidAtSigningTime: true,
    },
  ];
};

/** An in-memory e-imzo-server: challenge/auth, timestamp, verify, join and the mobile flow. */
export function mockEimzoServer(options: MockServerOptions = {}): MockServer {
  const requests: RecordedRequest[] = [];
  const subject = options.subject ?? MOCK_SUBJECT;
  const siteId = options.siteId ?? '0000';
  const polls = new Map<string, number>();
  let counter = 0;

  const routes: [RegExp, (body: string, match: RegExpMatchArray) => Record<string, unknown>][] = [
    [
      /\/frontend\/challenge$/,
      () => ({ challenge: `challenge-${++counter}`, ttl: 120, message: '' }),
    ],
    [/\/backend\/auth$/, () => ({ subjectCertificateInfo: subject, message: '' })],
    [
      /\/frontend\/timestamp\/pkcs7$/,
      (body) => ({ pkcs7b64: body, timestampedSignerList: [subject], message: '' }),
    ],
    [
      /\/backend\/pkcs7\/verify\/attached$/,
      (body) => ({
        pkcs7Info: {
          signers: signersOf(body, subject),
          documentBase64: toBase64(readMockPkcs7(body).data),
        },
        message: '',
      }),
    ],
    [
      /\/backend\/pkcs7\/verify\/detached$/,
      (body) => ({
        pkcs7Info: { signers: signersOf(body.split('|')[1] ?? '', subject) },
        message: '',
      }),
    ],
    [
      /\/frontend\/pkcs7\/make-attached$/,
      (body) => ({ pkcs7b64: body.split('|')[1], message: '' }),
    ],
    [/\/frontend\/pkcs7\/join$/, (body) => ({ pkcs7b64: body.split('|')[0], message: '' })],
    [
      /\/frontend\/mobile\/auth$/,
      () => ({
        siteId,
        documentId: `DOC${++counter}`,
        challange: 'F8D2181DC6C02EA819B88FF3EF49BE0C',
      }),
    ],
    [/\/frontend\/mobile\/sign$/, () => ({ siteId, documentId: `DOC${++counter}` })],
    [
      /\/frontend\/mobile\/status$/,
      (body) => {
        const id = new URLSearchParams(body).get('documentId') ?? '';
        const seen = polls.get(id) ?? 0;
        polls.set(id, seen + 1);
        return { status: seen < (options.pendingPolls ?? 1) ? 2 : 1 };
      },
    ],
    [/\/backend\/mobile\/authenticate\/([^/]+)$/, () => ({ subjectCertificateInfo: subject })],
    [
      /\/backend\/mobile\/verify$/,
      (body) => ({
        subjectCertificateInfo: subject,
        verificationInfo: {
          signingTime: '2026-11-29 12:00:00',
          timestampedTime: '2026-11-29 12:00:01',
        },
        pkcs7Attached: toBase64(fromBase64(new URLSearchParams(body).get('document') ?? '')),
      }),
    ],
    [
      /\/ping$/,
      () => ({
        serverDateTime: '2026-11-29 12:00:00',
        yourIP: '127.0.0.1',
        vpnKeyInfo: {
          serialNumber: '1',
          validFrom: '2026-01-01 00:00:00',
          validTo: '2027-01-01 00:00:00',
        },
      }),
    ],
    [
      /\/info$/,
      () => ({
        version: '2.0.0',
        serverTime: '2026.11.29 12:00:00',
        vpnKeyInfo: {
          serialNumber: '1',
          validFrom: '2026.01.01 00:00:00',
          validTo: '2027.01.01 00:00:00',
        },
        trustedCertificates: [],
      }),
    ],
  ];

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    // Relative URLs are fine in browsers; resolve them like a page on http://mock would.
    const url = input instanceof Request ? input.url : new URL(String(input), 'http://mock').href;
    const request = new Request(url, input instanceof Request ? input : init);
    const path = new URL(request.url, 'http://mock').pathname;
    const body = await request.text();
    requests.push({ method: request.method, path, body, headers: request.headers });
    for (const [pattern, handle] of routes) {
      const match = path.match(pattern);
      if (!match) continue;
      const forced = Object.entries(options.statuses ?? {}).find(([suffix]) =>
        path.endsWith(suffix),
      )?.[1];
      const reply = handle(body, match);
      return json({
        status: 1,
        ...reply,
        ...(forced === undefined ? {} : { status: forced, message: `forced ${forced}` }),
      });
    }
    return new Response('Not found', { status: 404 });
  };
  return { fetch: fetchImpl as typeof fetch, requests };
}
