import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  external: ['react-native', 'react'],
  target: 'es2024',
  dts: true,
  sourcemap: true,
  clean: true,
});
