// plugins/imzokit.client.ts — client only: E-IMZO lives on the user's computer
import { createImzoPlugin } from '@imzokit/vue';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createImzoPlugin({ desktop: {}, mobile: '/frontend/mobile' }));
});
