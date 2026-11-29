import type { CertSummary } from '@imzokit/protocol';

/** Where a key lives. Each kind maps to one E-IMZO plugin. */
export type KeyKind = 'pfx' | 'ytks' | 'idcard' | 'baikey' | 'ckc' | 'uzgrd' | 'ftjc';

interface FileKey {
  disk: string;
  path: string;
  name: string;
  alias: string;
  cert: CertSummary;
}

/** A key the user can pick. Nothing here is secret; it is safe to show and to log. */
export type KeyRef =
  | ({ kind: 'pfx' } & FileKey)
  | ({ kind: 'ytks' } & FileKey)
  /** All connected readers. E-IMZO signs with the literal id "idcard", not per reader. */
  | { kind: 'idcard'; readers: readonly unknown[] }
  | { kind: 'baikey'; tokens: readonly unknown[] }
  | { kind: 'uzgrd'; tokens: readonly unknown[] }
  | { kind: 'ckc'; devices: readonly unknown[] }
  | { kind: 'ftjc'; cardUID: string; cert: CertSummary };

/** Stable identity of a key, used by {@link KeyRing} and as a React key. */
export function keyRefId(ref: KeyRef): string {
  switch (ref.kind) {
    case 'pfx':
    case 'ytks':
      return `${ref.kind}:${ref.disk}:${ref.path}:${ref.name}:${ref.alias}`;
    case 'ftjc':
      return `ftjc:${ref.cardUID}`;
    default:
      // Hardware tokens are addressed by a literal signer id; one per kind.
      return ref.kind;
  }
}

/** Human label: the certificate owner for file keys, the device kind otherwise. */
export function keyRefLabel(ref: KeyRef): string {
  switch (ref.kind) {
    case 'pfx':
    case 'ytks':
    case 'ftjc':
      return ref.cert.cn || ref.kind.toUpperCase();
    case 'idcard':
      return 'ID card';
    case 'baikey':
      return 'BAIK token';
    case 'uzgrd':
      return 'UZGUARD token';
    case 'ckc':
      return 'USB token (CKC)';
  }
}
