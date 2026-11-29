/**
 * Create the boilerplate for a new package (package.json, tsconfig, tsdown config).
 *   node scripts/new-package.ts <name> "<description>" [dep ...]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [name, description, ...deps] = process.argv.slice(2);
if (!name || !description)
  throw new Error('usage: node scripts/new-package.ts <name> "<description>" [dep ...]');
const dir = join(import.meta.dirname, '..', 'packages', name);
mkdirSync(join(dir, 'src'), { recursive: true });
mkdirSync(join(dir, 'test'), { recursive: true });

const pkg = {
  name: `@imzokit/${name}`,
  version: '0.1.0',
  description,
  keywords: [
    'e-imzo',
    'eimzo',
    'imzo',
    'elektron-imzo',
    'эцп',
    'eri',
    'digital-signature',
    'uzbekistan',
    'pkcs7',
  ],
  license: 'ISC',
  author: 'Ulugbek Erkinov <erkinov997@gmail.com>',
  homepage: 'https://ulugbek-erkinov.github.io/imzokit/',
  repository: {
    type: 'git',
    url: 'git+https://github.com/ulugbek-erkinov/imzokit.git',
    directory: `packages/${name}`,
  },
  bugs: 'https://github.com/ulugbek-erkinov/imzokit/issues',
  type: 'module',
  sideEffects: false,
  exports: {
    '.': { types: './dist/index.d.ts', default: './dist/index.js' },
    './package.json': './package.json',
  },
  files: ['dist'],
  engines: { node: '>=22.12.0' },
  publishConfig: { access: 'public', provenance: true },
  scripts: {
    build: 'tsdown',
    typecheck: 'tsc -p tsconfig.json',
    test: 'vitest run',
    'check:package': 'publint && attw --pack --profile esm-only',
  },
  dependencies: Object.fromEntries(deps.map((d) => [d, 'workspace:^'])),
  devDependencies: { tsdown: 'catalog:', typescript: 'catalog:', vitest: 'catalog:' },
};
writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
writeFileSync(
  join(dir, 'tsconfig.json'),
  `${JSON.stringify({ extends: '../../tsconfig.base.json', compilerOptions: { types: ['node'] }, include: ['src', 'test'] }, null, 2)}\n`,
);
writeFileSync(
  join(dir, 'tsdown.config.ts'),
  `import { defineConfig } from 'tsdown';\n\nexport default defineConfig({\n  entry: ['src/index.ts'],\n  format: 'esm',\n  platform: 'neutral',\n  target: 'es2024',\n  dts: true,\n  sourcemap: true,\n  clean: true,\n});\n`,
);
console.log(`created packages/${name}`);
