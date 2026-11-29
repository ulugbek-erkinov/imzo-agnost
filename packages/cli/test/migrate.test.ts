import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrate } from '../src/migrate.ts';

describe('imzokit migrate', () => {
  it('reports 1.x calls and rewrites imports only with --write', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'imzokit-'));
    const file = join(dir, 'app.ts');
    await writeFile(
      file,
      "import { EIMZOClient } from 'imzo-agnost';\nEIMZOClient.listAllUserKeys(a, b, c, d);\n",
    );
    const dry = await migrate(dir, false);
    expect(dry.changed).toEqual([file]);
    expect(dry.findings[0]).toMatchObject({ line: 2, hint: 'client.keys.all()' });
    expect(await readFile(file, 'utf8')).toContain("'imzo-agnost'");
    await migrate(dir, true);
    expect(await readFile(file, 'utf8')).toContain("'@imzokit/compat'");
  });
});
