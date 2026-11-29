// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// GitHub Pages project site. With a custom domain later: set DOCS_SITE=https://imzokit.uz and DOCS_BASE=/
const site = process.env.DOCS_SITE ?? 'https://ulugbek-erkinov.github.io';
const base = process.env.DOCS_BASE ?? '/imzokit';
const repo = 'https://github.com/ulugbek-erkinov/imzokit';

/** Search-console verification tokens, set as repository variables in the deploy workflow. */
const verification = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['yandex-verification', process.env.YANDEX_VERIFICATION],
]
  .filter(([, content]) => content)
  .map(([name, content]) => ({ tag: /** @type {const} */ ('meta'), attrs: { name, content } }));

/** Structured data so search engines understand this is a free software library for E-IMZO. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'ImzoKit',
  alternateName: ['E-IMZO SDK', 'E-IMZO JavaScript', 'imzo-agnost'],
  description:
    'Open-source TypeScript SDK for E-IMZO, the electronic digital signature (ERI, ЭЦП) of Uzbekistan: desktop E-IMZO, mobile ID-card and e-imzo-server.',
  codeRepository: repo,
  programmingLanguage: ['TypeScript', 'JavaScript'],
  runtimePlatform: ['Browser', 'Node.js', 'React Native'],
  license: 'https://opensource.org/licenses/ISC',
  keywords:
    'e-imzo, imzo, eimzo, elektron raqamli imzo, ERI, ЭЦП, электронная подпись, PKCS#7, Uzbekistan',
  inLanguage: ['uz', 'ru', 'en'],
  author: { '@type': 'Person', name: 'Ulugbek Erkinov', url: 'https://github.com/ulugbek-erkinov' },
};

const t = (uz, en, ru) => ({ uz, en, ru });

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: t('ImzoKit — E-IMZO SDK', 'ImzoKit — E-IMZO SDK', 'ImzoKit — E-IMZO SDK'),
      description:
        'E-IMZO (ERI, ЭЦП) integratsiyasi uchun TypeScript SDK: kompyuterdagi E-IMZO, telefondagi ID-karta va e-imzo-server. React, Vue, Angular, Node.js, Laravel.',
      logo: { src: './src/assets/logo.svg', replacesTitle: false },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Oʻzbekcha', lang: 'uz' },
        en: { label: 'English', lang: 'en' },
        ru: { label: 'Русский', lang: 'ru' },
      },
      social: [{ icon: 'github', label: 'GitHub', href: repo }],
      editLink: { baseUrl: `${repo}/edit/main/apps/docs/` },
      lastUpdated: true,
      credits: false,
      customCss: ['./src/styles/theme.css'],
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: `${site}${base}/og.png` } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#0b6bcb' } },
        { tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(jsonLd) },
        ...verification,
      ],
      sidebar: [
        {
          label: 'Boshlash',
          translations: { en: 'Start here', ru: 'Начало' },
          items: ['start/introduction', 'start/quickstart', 'start/installation', 'start/keys'],
        },
        {
          label: 'Qoʻllanmalar',
          translations: { en: 'Guides', ru: 'Руководства' },
          items: [
            'guides/desktop-login',
            'guides/sign-documents',
            'guides/mobile-id-card',
            'guides/multi-signature',
            'guides/e-imzo-server',
            'guides/local-network-access',
            'guides/testing',
          ],
        },
        {
          label: 'Frontend',
          items: [
            'frameworks/react',
            'frameworks/nextjs',
            'frameworks/vue',
            'frameworks/nuxt',
            'frameworks/angular',
            'frameworks/svelte',
            'frameworks/web-components',
            'frameworks/vanilla-js',
          ],
        },
        {
          label: 'Mobil',
          translations: { en: 'Mobile', ru: 'Мобильные' },
          items: ['frameworks/react-native', 'frameworks/flutter'],
        },
        {
          label: 'Backend',
          items: [
            'frameworks/node-express',
            'frameworks/hono',
            'frameworks/fastify',
            'frameworks/nestjs',
            'frameworks/laravel',
            'frameworks/django',
            'frameworks/spring-boot',
          ],
        },
        {
          label: 'Maʼlumotnoma',
          translations: { en: 'Reference', ru: 'Справочник' },
          items: [
            'reference/packages',
            'reference/errors',
            'reference/plugins',
            'migrate',
            'troubleshooting',
          ],
        },
      ],
    }),
  ],
});
