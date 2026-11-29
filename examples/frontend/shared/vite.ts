/** Vite dev server: send /frontend/* and /api/* to the example backend (default :3000). */
const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:3000';

export const proxy: Record<string, string> = {
  '/frontend': backend,
  '/api': backend,
};
