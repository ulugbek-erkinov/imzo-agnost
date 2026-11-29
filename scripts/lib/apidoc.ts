import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface ApidocArgument {
  name: string;
  optional: boolean;
  description: string;
}
export interface ApidocFunction {
  plugin: string;
  name: string;
  description: string;
  arguments: ApidocArgument[];
}
export interface ApidocPlugin {
  name: string;
  description: string;
  functions: ApidocFunction[];
}
export interface Snapshot {
  version: { major: string; minor: string; patch: string; edition: string };
  plugins: ApidocPlugin[];
}

export const SPEC_DIR: string = join(import.meta.dirname, '..', '..', 'spec', 'apidoc');

const semver = (file: string): number[] =>
  file
    .replace(/^v|\.json$/g, '')
    .split('.')
    .map(Number);
const compare = (a: string, b: string): number => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

/** The newest `spec/apidoc/vX.Y.Z.json` by version number (v10 sorts after v6). */
export function latestSnapshot(): { file: string; snapshot: Snapshot } {
  const file = readdirSync(SPEC_DIR)
    .filter((f) => /^v\d+\.\d+\.\d+\.json$/.test(f))
    .toSorted(compare)
    .at(-1);
  if (!file) throw new Error(`No apidoc snapshot in ${SPEC_DIR}`);
  return { file, snapshot: JSON.parse(readFileSync(join(SPEC_DIR, file), 'utf8')) as Snapshot };
}
