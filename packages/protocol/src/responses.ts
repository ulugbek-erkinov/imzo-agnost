/**
 * Response shapes for E-IMZO plugin methods.
 *
 * `apidoc` describes arguments only. These types come from the official `e-imzo-client.js`
 * and the demo pages. Fields not confirmed there are typed as optional.
 */
import type { PluginMethods } from './generated/methods.ts';

/** Every E-IMZO reply carries `success`; a failure carries a human-readable `reason`. */
export interface EimzoReply {
  success: boolean;
  reason?: string;
  [key: string]: unknown;
}

export interface VersionReply extends EimzoReply {
  major: string;
  minor: string;
  patch?: string;
  edition?: string;
}

export interface PfxCertificateItem {
  disk: string;
  path: string;
  name: string;
  /** Lower-case X.500-like string: `cn=...,serialnumber=...,validfrom=YYYY.MM.DD hh:mm:ss,...` */
  alias: string;
}

export interface FtjcTokenItem {
  cardUID: string;
  statusInfo?: string;
  ownerName?: string;
  /** Same format as a PFX alias. */
  info: string;
}

/** Known reply fields per method. Methods not listed here reply with {@link EimzoReply}. */
export interface KnownReplies {
  pfx: {
    list_all_certificates: { certificates: PfxCertificateItem[] };
    list_certificates: { certificates: PfxCertificateItem[] };
    list_disks: { disks?: unknown[] };
    load_key: { keyId: string };
  };
  ytks: {
    list_all_certificates: { certificates: PfxCertificateItem[] };
    list_certificates: { certificates: PfxCertificateItem[] };
    load_key: { keyId: string };
  };
  pkcs7: {
    create_pkcs7: { pkcs7_64: string; signer_serial_number?: string; signature_hex?: string };
  };
  x509: {
    get_certificate_chain: { certificates?: string[] };
  };
  idcard: { list_readers: { readers: unknown[] } };
  baikey: { list_tokens: { tokens: unknown[] } };
  uzgrd: { list_tokens: { tokens: unknown[] } };
  ckc: { list_ckc: { devices: unknown[] } };
}

/** Plugin names this E-IMZO version documents. */
export type PluginName = keyof PluginMethods;
/** Method names of one plugin. */
export type MethodName<P extends PluginName> = keyof PluginMethods[P] & string;
/** Argument tuple of one method. */
export type MethodArgs<
  P extends PluginName,
  M extends MethodName<P>,
> = PluginMethods[P][M] extends readonly unknown[] ? PluginMethods[P][M] : never;
/** Reply of one method: known fields merged into the base reply. */
export type MethodReply<P extends PluginName, M extends MethodName<P>> = EimzoReply &
  (P extends keyof KnownReplies
    ? M extends keyof KnownReplies[P]
      ? KnownReplies[P][M]
      : unknown
    : unknown);

/** Literal signer ids for hardware keys. A PFX or YTKS key uses the `keyId` from `load_key`. */
export type HardwareSignerId = 'idcard' | 'baikey' | 'ckc';
export type KeyId = string & { readonly __brand: 'KeyId' };
export type SignerId = KeyId | HardwareSignerId;

/**
 * Methods that open an E-IMZO dialog (password or PIN) and wait for the user.
 * Transports give these a long default timeout.
 */
export const INTERACTIVE_METHODS: ReadonlySet<string> = new Set([
  'pkcs7.create_pkcs7',
  'pfx.verify_password',
  'pfx.change_password',
  'ytks.verify_password',
  'ytks.change_password',
  'idcard.personalize',
  'baikey.personalize',
  'uzgrd.personalize',
  'pki.enroll_pfx_step1',
  'pki.enroll_pfx_step2',
  'ftjc.verify_pin',
]);
