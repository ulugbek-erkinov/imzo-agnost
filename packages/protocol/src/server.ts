/**
 * Types and status codes for E-IMZO-SERVER (e-imzo-server.jar, 1.x and 2.x).
 * Source: github.com/qo0p/e-imzo-doc, sections 2 and 3.
 */

/** How a status should be handled. `infrastructure` must never be shown to the user as a bad signature. */
export type StatusKind = 'ok' | 'pending' | 'rejected' | 'infrastructure';

export interface StatusInfo {
  kind: StatusKind;
  /** Stable machine-readable name. */
  code: string;
  /** What happened, in English. */
  message: string;
}

const s = (kind: StatusKind, code: string, message: string): StatusInfo => ({
  kind,
  code,
  message,
});

/** `/backend/auth` */
export const AUTH_STATUS: Readonly<Record<number, StatusInfo>> = {
  1: s('ok', 'ok', 'Success'),
  [-1]: s(
    'infrastructure',
    'status_check_failed',
    'Could not check the certificate status. Usually the VPN to vpn.e-imzo.uz is down.',
  ),
  [-5]: s(
    'rejected',
    'signing_time_out_of_window',
    "Signing time is outside the allowed window (auth.service.valid.minutes.window). Check the user's clock.",
  ),
  [-10]: s('rejected', 'signature_invalid', 'The signature is invalid.'),
  [-11]: s('rejected', 'certificate_invalid', 'The certificate is invalid.'),
  [-12]: s(
    'rejected',
    'certificate_invalid_at_signing_time',
    'The certificate was not valid at the signing time.',
  ),
  [-20]: s('rejected', 'challenge_expired', 'Challenge not found or expired. Request a new one.'),
  [-24]: s('rejected', 'policy_not_allowed', 'The certificate policy is not in the allowed set.'),
  [-25]: s('rejected', 'ca_not_allowed', 'The issuing CA is not allowed.'),
};

/** `/backend/pkcs7/verify/attached` and `/detached` */
export const VERIFY_STATUS: Readonly<Record<number, StatusInfo>> = {
  1: s('ok', 'ok', 'Success'),
  [-1]: s(
    'infrastructure',
    'status_check_failed',
    'Could not check the certificate status. Usually the VPN is down.',
  ),
  [-10]: s('rejected', 'signature_invalid', 'The signature is invalid.'),
  [-11]: s('rejected', 'certificate_invalid', 'The certificate is invalid.'),
  [-12]: s(
    'rejected',
    'certificate_invalid_at_signing_time',
    'The certificate was not valid at the signing time.',
  ),
  [-20]: s(
    'infrastructure',
    'timestamp_status_check_failed',
    'Could not check the status of the timestamp certificate.',
  ),
  [-21]: s('rejected', 'timestamp_invalid', 'The timestamp signature or hash is invalid.'),
  [-22]: s('rejected', 'timestamp_certificate_invalid', 'The timestamp certificate is invalid.'),
  [-23]: s(
    'rejected',
    'timestamp_certificate_invalid_at_signing_time',
    'The timestamp certificate was not valid at the signing time.',
  ),
  [-24]: s('rejected', 'policy_not_allowed', 'The certificate policy is not in the allowed set.'),
  [-25]: s('rejected', 'ca_not_allowed', 'The issuing CA is not allowed.'),
};

/** Generic `/frontend/*` methods (challenge, timestamp, make-attached, join). */
export const FRONTEND_STATUS: Readonly<Record<number, StatusInfo>> = {
  1: s('ok', 'ok', 'Success'),
};

/** `/frontend/mobile/*` */
export const MOBILE_FRONTEND_STATUS: Readonly<Record<number, StatusInfo>> = {
  0: s('infrastructure', 'bad_response', 'Bad response (should never happen).'),
  1: s('ok', 'ok', 'Success'),
  2: s('pending', 'not_uploaded_yet', 'The phone has not uploaded the signature yet.'),
  [-1]: s('infrastructure', 'redis_error', 'Redis error on e-imzo-server.'),
  [-2]: s('rejected', 'document_expired', 'No record for this documentId; it probably expired.'),
  [-9]: s('infrastructure', 'unexpected', 'Unexpected error. See the e-imzo-server log.'),
  [-10]: s('infrastructure', 'see_log', 'See the e-imzo-server log.'),
};

/** `/backend/mobile/*` */
export const MOBILE_BACKEND_STATUS: Readonly<Record<number, StatusInfo>> = {
  0: s('infrastructure', 'bad_response', 'Bad response (should never happen).'),
  1: s('ok', 'ok', 'Success'),
  [-1]: s('infrastructure', 'redis_error', 'Redis error on e-imzo-server.'),
  [-2]: s('rejected', 'document_expired', 'No record for this documentId; it probably expired.'),
  [-4]: s(
    'rejected',
    'pkcs7_invalid',
    'The PKCS#7 structure is invalid or missing for this documentId.',
  ),
  [-5]: s('rejected', 'signature_invalid', 'The signature is invalid.'),
  [-6]: s('rejected', 'certificate_invalid', 'The certificate is invalid.'),
  [-7]: s(
    'rejected',
    'certificate_invalid_at_signing_time',
    'The certificate was not valid at the signing time.',
  ),
  [-8]: s(
    'infrastructure',
    'status_check_failed',
    'Could not check the certificate status. See the e-imzo-server log.',
  ),
  [-9]: s(
    'rejected',
    'signing_time_out_of_window',
    'The phone clock and server clock differ by more than auth.service.valid.minutes.window.',
  ),
  [-99]: s(
    'rejected',
    'unexpected_or_digest_mismatch',
    'Unexpected error. "Calculated digest ... does not match" means the document sent to verify is not the one the phone hashed.',
  ),
};

/** Look up a status; unknown codes are treated as infrastructure problems. */
export function describeStatus(
  table: Readonly<Record<number, StatusInfo>>,
  status: number,
): StatusInfo {
  return (
    table[status] ??
    s('infrastructure', 'unknown_status', `Unknown e-imzo-server status ${status}.`)
  );
}

/** Subject fields keyed as e-imzo-server returns them: CN, UID, SURNAME, "1.2.860.3.16.1.2" (PINFL), ... */
export type SubjectName = Readonly<Record<string, string>>;

export interface SubjectCertificateInfo {
  serialNumber: string;
  subjectName: SubjectName;
  X500Name?: string;
  validFrom: string;
  validTo: string;
}

export interface CertificateDetails {
  subjectInfo: SubjectName;
  issuerInfo: SubjectName;
  serialNumber: string;
  subjectName: string;
  issuerName: string;
  validFrom: string;
  validTo: string;
  publicKey?: { keyAlgName: string; publicKey: string };
  signature?: { signAlgName: string; signature: string };
}

export interface TimeStampInfo {
  certificate: CertificateDetails[];
  verified: boolean;
  certificateVerified: boolean;
  certificateValidAtSigningTime: boolean;
  time: string;
  tsa?: string;
  tsaPolicy?: string;
  serialNumber?: string;
  [key: string]: unknown;
}

export interface SignerInfo {
  signerId: { issuer: string; subjectSerialNumber: string };
  signingTime: string;
  signature: string;
  digest: string;
  certificate: CertificateDetails[];
  verified: boolean;
  certificateVerified: boolean;
  certificateValidAtSigningTime: boolean;
  timeStampInfo?: TimeStampInfo;
  revokedStatusInfo?: unknown;
  exception?: string;
  policyIdentifiers?: string[];
  OCSPResponse?: string;
  [key: string]: unknown;
}

export interface Pkcs7Info {
  signers: SignerInfo[];
  /** Only for attached PKCS#7. */
  documentBase64?: string;
}

export interface VpnKeyInfo {
  serialNumber: string;
  X500Name?: string;
  validFrom: string;
  validTo: string;
  subjectInfo?: SubjectName;
}

/** Well-known OIDs that appear in subject names. */
export const OID = {
  PINFL: '1.2.860.3.16.1.2',
  TIN_LEGAL: '1.2.860.3.16.1.1',
} as const;
