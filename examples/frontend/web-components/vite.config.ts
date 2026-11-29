/**
 * Only for running this example inside the ImzoKit repo: serves the local build of
 * @imzokit/elements in place of the CDN file. In your project, just use the <script> tag.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { proxy } from '@examples/shared/vite';
import { defineConfig, type Plugin } from 'vite';

const CDN = 'https://cdn.jsdelivr.net/npm/@imzokit/elements@0/dist/imzokit.iife.js';
const local = createRequire(import.meta.url).resolve('@imzokit/elements/iife');

const localElements = (): Plugin => ({
  name: 'local-imzokit-elements',
  transformIndexHtml: (html) => html.replace(CDN, '/imzokit.iife.js'),
  configureServer(server) {
    server.middlewares.use('/imzokit.iife.js', (_req, res) => {
      res.setHeader('content-type', 'text/javascript');
      res.end(readFileSync(local));
    });
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'imzokit.iife.js', source: readFileSync(local) });
  },
});

export default defineConfig({ plugins: [localElements()], server: { proxy } });
