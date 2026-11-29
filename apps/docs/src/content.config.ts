import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Starlight has no built-in Uzbek UI strings; src/content/i18n/uz.json provides them.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
