import { proxy } from '@examples/shared/vite';
import { defineConfig } from 'vite';

export default defineConfig({ server: { proxy }, build: { target: 'es2024' } });
