import { proxy } from '@examples/shared/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [vue()], server: { proxy }, build: { target: 'es2024' } });
