import { defineConfig } from 'tsdown';

export default defineConfig([
  {
    entry: ['src/index.ts', 'src/define.ts'],
    format: 'esm',
    platform: 'browser',
    target: 'es2024',
    dts: true,
    sourcemap: true,
    clean: true,
  },
  {
    // Single file for <script> tags and CDNs, all dependencies bundled.
    entry: { imzokit: 'src/cdn.ts' },
    format: 'iife',
    globalName: 'ImzoKit',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    sourcemap: true,
    noExternal: [/.*/],
    outExtensions: () => ({ js: '.js' }),
  },
]);
