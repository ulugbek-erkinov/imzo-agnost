/**
 * The backend contract every example backend implements (examples/README.md).
 * Login itself is `createLogin` / `useLogin` from ImzoKit, which posts to /api/auth/*.
 */
import { toBase64, utf8 } from '@imzokit/gost';

export interface Person {
  name: string;
  pinfl: string | null;
  tin: string | null;
  organization: string | null;
}

export interface Signer extends Person {
  serialNumber: string;
  signingTime: string;
}

/** What /api/auth/login and /api/auth/mobile return. */
export interface LoginReply {
  user: Person;
}

export interface VerifyReply {
  pkcs7: string;
  signers: Signer[];
}

/** Base64 of a text document, as the backend expects it. */
export const encodeDocument = (text: string): string => toBase64(utf8(text));

/** Ask the backend to timestamp and verify a signed document. */
export async function verifyDocument(text: string, pkcs7: string): Promise<VerifyReply> {
  const response = await fetch('/api/documents/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ document: encodeDocument(text), pkcs7 }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body?.error?.message ?? `HTTP ${response.status}`);
  return body as VerifyReply;
}

/** One line for the status bar. */
export function describeStatus(s: {
  status: string;
  channel: string | undefined;
  desktop: string;
  version: string | undefined;
}): string {
  if (s.status === 'connecting' || s.status === 'idle') return 'E-IMZO qidirilmoqda…';
  if (s.channel === 'desktop') return `E-IMZO ${s.version ?? ''} ulandi`;
  if (s.channel === 'mobile') return 'E-IMZO ilovasi (ID-karta) orqali';
  return (
    {
      'not-installed': 'E-IMZO o‘rnatilmagan yoki ishlamayapti',
      'permission-denied': 'Brauzer E-IMZO bilan ulanishga ruxsat bermadi',
      outdated: 'E-IMZO versiyasi eski, yangilang',
      'api-key-rejected': 'E-IMZO bu domen uchun API kalitini rad etdi',
    }[s.desktop] ?? 'E-IMZO mavjud emas'
  );
}
