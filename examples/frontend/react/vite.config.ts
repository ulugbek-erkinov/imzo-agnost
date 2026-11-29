import { proxy } from '@examples/shared/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [react()], server: { proxy }, build: { target: 'es2024' } });
