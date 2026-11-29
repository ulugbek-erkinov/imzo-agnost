import { OID, type SubjectName } from '@imzokit/protocol';

/** The fields most apps store about a signer, read from an e-imzo-server subject name. */
export interface Person {
  /** CN, e.g. "IVANOV IVAN". */
  name: string;
  /** Personal identification number (14 digits), when present. */
  pinfl: string | undefined;
  /** Individual taxpayer number (UID), when present. */
  tin: string | undefined;
  /** Organisation TIN for legal-entity keys. */
  organizationTin: string | undefined;
  organization: string | undefined;
  title: string | undefined;
}

/** Map a subject name (`subjectCertificateInfo.subjectName` or `certificate[0].subjectInfo`) to a {@link Person}. */
export function personOf(subject: SubjectName): Person {
  // Keys are upper case in current e-imzo-server releases; accept any case to be safe.
  const fields = new Map(Object.entries(subject).map(([k, v]) => [k.toUpperCase(), v]));
  const get = (key: string): string | undefined => fields.get(key) || undefined;
  return {
    name: get('CN') ?? '',
    pinfl: get(OID.PINFL),
    tin: get('UID'),
    organizationTin: get(OID.TIN_LEGAL),
    organization: get('O'),
    title: get('T'),
  };
}
