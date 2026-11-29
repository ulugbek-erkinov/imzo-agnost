import { proxy } from '@examples/shared/vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [svelte()],
  server: { proxy },
  build: { target: 'es2024' },
});
