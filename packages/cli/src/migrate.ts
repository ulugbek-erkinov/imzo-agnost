import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.svelte']);
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', '.next', '.nuxt', '.output']);

/** Hints for 1.x APIs, shown next to each occurrence. */
const HINTS: readonly [RegExp, string][] = [
  [/\bCAPIWS\.callFunction\b/, "client.call('plugin', 'method', [args]) from @imzokit/desktop"],
  [/\bEIMZOClient\.listAllUserKeys\b/, 'client.keys.all()'],
  [/\bEIMZOClient\.loadKey\b/, 'client.keys.load(ref) or client.ring.get(ref)'],
  [/\bEIMZOClient\.createPkcs7\b|createPkcs7Async/, 'key.sign(data, { detached })'],
  [/\bsessionManager\b|\bEIMZOSessionManager\b/, 'KeyRing (memory only; never store key ids)'],
  [
    /verifyPkcs7(Attached|Detached)Async|getPkcs7(Attached|Detached)InfoAsync/,
    'server.verifyAttached() / verifyDetached() on your backend',
  ],
  [/attachTimestampTokenPkcs7Async/, 'server.timestamp(pkcs7)'],
];

export interface Finding {
  file: string;
  line: number;
  text: string;
  hint: string;
}

async function* walk(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (EXTENSIONS.has(extname(entry.name))) yield path;
  }
}

/** Rewrite `imzo-agnost` imports to `@imzokit/compat` (with `write`) and list 1.x calls to modernise. */
export async function migrate(
  dir: string,
  write: boolean,
): Promise<{ changed: string[]; findings: Finding[] }> {
  const changed: string[] = [];
  const findings: Finding[] = [];
  for await (const file of walk(dir)) {
    const source = await readFile(file, 'utf8');
    if (!source.includes('imzo-agnost') && !HINTS.some(([re]) => re.test(source))) continue;
    source.split('\n').forEach((text, i) => {
      for (const [re, hint] of HINTS)
        if (re.test(text)) findings.push({ file, line: i + 1, text: text.trim(), hint });
    });
    const next = source.replace(/(['"])imzo-agnost\1/g, '$1@imzokit/compat$1');
    if (next !== source) {
      changed.push(file);
      if (write) await writeFile(file, next);
    }
  }
  return { changed, findings };
}
