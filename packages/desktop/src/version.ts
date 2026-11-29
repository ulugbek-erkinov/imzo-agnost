import type { VersionReply } from '@imzokit/protocol';

export interface EimzoVersion {
  major: number;
  minor: number;
  patch: number;
  edition: string | undefined;
  /** "6.3.7" */
  text: string;
}

export function parseVersion(reply: VersionReply): EimzoVersion {
  const major = Number.parseInt(reply.major, 10) || 0;
  const minor = Number.parseInt(reply.minor, 10) || 0;
  const patch = Number.parseInt(reply.patch ?? '0', 10) || 0;
  return { major, minor, patch, edition: reply.edition, text: `${major}.${minor}.${patch}` };
}

/**
 * Compare with a required version such as "4.86" or "6.3". E-IMZO 4.x numbered minors as
 * two digits (4.86 > 4.12), which is plain numeric comparison per component.
 */
export function versionAtLeast(version: EimzoVersion, required: string): boolean {
  const [major = 0, minor = 0, patch = 0] = required
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  if (version.major !== major) return version.major > major;
  if (version.minor !== minor) return version.minor > minor;
  return version.patch >= patch;
}
