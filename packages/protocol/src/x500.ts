/**
 * Parse the alias string E-IMZO returns for PFX/YTKS keys (and the `info` of tokens) into a typed
 * certificate summary. Example alias:
 *
 *   cn=ivanov ivan,name=ivan,surname=ivanov,o=example,t=director,uid=400000000,
 *   1.2.860.3.16.1.2=30000000000000,serialnumber=7700000,validfrom=2022.09.16 12:21:38,
 *   validto=2024.09.16 23:59:59
 */

export interface CertSummary {
  /** Common name, as written in the certificate. */
  cn: string;
  /** Personal identification number (OID 1.2.860.3.16.1.2). */
  pinfl?: string;
  /** Legal-entity taxpayer number (OID 1.2.860.3.16.1.1), only for organisation certificates. */
  tin?: string;
  /** Individual taxpayer number (UID). */
  uid?: string;
  /** Organisation (O). */
  organization?: string;
  /** Position or title (T). */
  title?: string;
  serialNumber?: string;
  validFrom?: Date;
  validTo?: Date;
  /** All parsed fields, keys upper-cased, OIDs replaced by PINFL / INN. */
  fields: Readonly<Record<string, string>>;
}

const OID_NAMES: Readonly<Record<string, string>> = {
  '1.2.860.3.16.1.1': 'INN',
  '1.2.860.3.16.1.2': 'PINFL',
};

/** "2022.09.16 12:21:38" (Tashkent time, UTC+5) -> Date. */
function parseDate(s: string | undefined): Date | undefined {
  if (!s) return undefined;
  const d = new Date(`${s.replace(/\./g, '-').replace(' ', 'T')}+05:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** Split `k=v,k=v` where values may themselves contain commas. A new pair starts at `,KEY=`. */
export function parseAlias(alias: string): CertSummary {
  const fields: Record<string, string> = {};
  const re = /(?:^|,)\s*([A-Za-z][A-Za-z0-9]*|\d+(?:\.\d+)+)=/g;
  const marks: { key: string; start: number; valueStart: number }[] = [];
  for (let m = re.exec(alias); m !== null; m = re.exec(alias)) {
    marks.push({ key: m[1] as string, start: m.index, valueStart: m.index + m[0].length });
  }
  marks.forEach((mark, i) => {
    const end = i + 1 < marks.length ? (marks[i + 1] as { start: number }).start : alias.length;
    const raw = mark.key.toUpperCase();
    const key = OID_NAMES[raw] ?? raw;
    fields[key] = alias.slice(mark.valueStart, end).trim();
  });

  const summary: CertSummary = { cn: fields.CN ?? '', fields };
  const set = <K extends keyof CertSummary>(k: K, v: CertSummary[K] | undefined): void => {
    if (v !== undefined && v !== '') summary[k] = v;
  };
  set('pinfl', fields.PINFL);
  set('tin', fields.INN);
  set('uid', fields.UID);
  set('organization', fields.O);
  set('title', fields.T);
  set('serialNumber', fields.SERIALNUMBER);
  set('validFrom', parseDate(fields.VALIDFROM));
  set('validTo', parseDate(fields.VALIDTO));
  return summary;
}

/** True when `validTo` is in the past (or missing) at `now`. */
export function isExpired(cert: Pick<CertSummary, 'validTo'>, now: Date = new Date()): boolean {
  return !cert.validTo || cert.validTo.getTime() < now.getTime();
}
