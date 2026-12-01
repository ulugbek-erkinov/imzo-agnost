import { imzoOptions } from '@examples/shared/imzo';
import { createImzoPlugin } from '@imzokit/vue';

// E-IMZO lives in the browser, so the plugin is client-only (.client.ts).
export default defineNuxtPlugin(async (nuxtApp) => {
  nuxtApp.vueApp.use(createImzoPlugin(await imzoOptions()));
});
