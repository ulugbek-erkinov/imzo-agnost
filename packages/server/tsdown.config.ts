import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts', 'src/browser.ts', 'src/proxy.ts', 'src/express.ts'],
  format: 'esm',
  platform: 'node',
  fixedExtension: false,
  target: 'es2024',
  dts: true,
  sourcemap: true,
  clean: true,
});
