import '@examples/shared/style.css';
import { imzoOptions } from '@examples/shared/imzo';
import { createImzoPlugin } from '@imzokit/vue';
import { createApp } from 'vue';
import App from './App.vue';

createApp(App)
  // Creates the store, finds E-IMZO, provides it to every component.
  .use(createImzoPlugin(await imzoOptions()))
  .mount('#app');
