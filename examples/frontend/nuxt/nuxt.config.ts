export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  css: ['@examples/shared/style.css'],
  // Workspace packages ship TypeScript sources in this monorepo.
  build: { transpile: ['@examples/shared'] },
  app: { head: { title: 'ImzoKit · Nuxt', htmlAttrs: { lang: 'uz' } } },
  // One Vue copy for the app and @imzokit/vue, so provide/inject see each other.
  vite: { resolve: { dedupe: ['vue'] } },
  telemetry: false,
});
