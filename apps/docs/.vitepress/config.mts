import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type DefaultTheme, defineConfig, type HeadConfig } from 'vitepress';
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons';
import llmstxt from 'vitepress-plugin-llms';

/** Set by the Pages workflow from the repository name, so a rename never breaks the site. */
const env = (name: string): string | undefined => process.env[name] || undefined;
const SITE = (env('DOCS_SITE') ?? 'https://ulugbek-erkinov.github.io').replace(/\/$/, '');
/**
 * Always "/…/". In CI configure-pages gives "/imzokit", or "" for a custom domain;
 * locally (no DOCS_SITE) the GitHub Pages path is assumed.
 */
const BASE =
  `/${(env('DOCS_SITE') ? (process.env.DOCS_BASE ?? '') : '/imzokit').replace(/^\/+|\/+$/g, '')}/`.replace(
    '//',
    '/',
  );
const REPO = env('DOCS_REPO') ?? 'https://github.com/ulugbek-erkinov/imzokit';
const PAGES = join(import.meta.dirname, '..', 'pages');

type Locale = '' | 'en' | 'ru';
const LOCALES: Locale[] = ['', 'en', 'ru'];
const HREFLANG: Record<Locale, string> = { '': 'uz', en: 'en', ru: 'ru' };

/** [uz, en, ru] */
type Label = [string, string, string];
interface Item {
  label: Label;
  link: string;
}
interface Group {
  label: Label;
  items: Item[];
  collapsed?: boolean;
}

/** One sidebar for every language. Russian links to English where a page is not translated yet. */
const SIDEBAR: Group[] = [
  {
    label: ['Boshlash', 'Getting started', 'Начало работы'],
    items: [
      {
        label: ['ImzoKit nima', 'What is ImzoKit', 'Что такое ImzoKit'],
        link: 'start/introduction',
      },
      { label: ['Oʻrnatish', 'Installation', 'Установка'], link: 'start/installation' },
      { label: ['Tezkor start', 'Quick start', 'Быстрый старт'], link: 'start/quickstart' },
      { label: ['Kalit turlari', 'Key types', 'Типы ключей'], link: 'start/keys' },
    ],
  },
  {
    label: ['Frontend', 'Frontend', 'Фронтенд'],
    items: [
      { label: ['React (hooks)', 'React (hooks)', 'React (хуки)'], link: 'frameworks/react' },
      {
        label: ['Vue (composables)', 'Vue (composables)', 'Vue (composables)'],
        link: 'frameworks/vue',
      },
      {
        label: ['Angular (signals)', 'Angular (signals)', 'Angular (signals)'],
        link: 'frameworks/angular',
      },
      {
        label: ['Svelte (stores)', 'Svelte (stores)', 'Svelte (stores)'],
        link: 'frameworks/svelte',
      },
      { label: ['Next.js', 'Next.js', 'Next.js'], link: 'frameworks/nextjs' },
      { label: ['Nuxt', 'Nuxt', 'Nuxt'], link: 'frameworks/nuxt' },
      {
        label: ['Vanilla JS / TS', 'Vanilla JS / TS', 'Vanilla JS / TS'],
        link: 'frameworks/vanilla-js',
      },
      {
        label: ['Web Components (CDN)', 'Web Components (CDN)', 'Web Components (CDN)'],
        link: 'frameworks/web-components',
      },
    ],
  },
  {
    label: ['Mobil', 'Mobile', 'Мобильные'],
    items: [
      {
        label: ['ID-karta (mobil web)', 'ID card (mobile web)', 'ID-карта (мобильный веб)'],
        link: 'guides/mobile-id-card',
      },
      {
        label: ['React Native / Expo', 'React Native / Expo', 'React Native / Expo'],
        link: 'frameworks/react-native',
      },
      { label: ['Flutter', 'Flutter', 'Flutter'], link: 'frameworks/flutter' },
    ],
  },
  {
    label: ['Backend', 'Backend', 'Бэкенд'],
    items: [
      {
        label: ['Node.js · Express', 'Node.js · Express', 'Node.js · Express'],
        link: 'frameworks/node-express',
      },
      { label: ['Fastify', 'Fastify', 'Fastify'], link: 'frameworks/fastify' },
      { label: ['Hono', 'Hono', 'Hono'], link: 'frameworks/hono' },
      { label: ['NestJS', 'NestJS', 'NestJS'], link: 'frameworks/nestjs' },
      {
        label: ['Python · FastAPI', 'Python · FastAPI', 'Python · FastAPI'],
        link: 'frameworks/fastapi',
      },
      {
        label: ['Python · Django', 'Python · Django', 'Python · Django'],
        link: 'frameworks/django',
      },
      { label: ['PHP · Laravel', 'PHP · Laravel', 'PHP · Laravel'], link: 'frameworks/laravel' },
      { label: ['Go', 'Go', 'Go'], link: 'frameworks/go' },
      {
        label: ['Java · Spring Boot', 'Java · Spring Boot', 'Java · Spring Boot'],
        link: 'frameworks/spring-boot',
      },
    ],
  },
  {
    label: ['Server', 'Server', 'Сервер'],
    items: [
      {
        label: ['e-imzo-server oʻrnatish', 'Deploy e-imzo-server', 'Установка e-imzo-server'],
        link: 'guides/e-imzo-server',
      },
      {
        label: ['Testlar va mock-server', 'Tests and mock-server', 'Тесты и mock-server'],
        link: 'guides/testing',
      },
    ],
  },
  {
    label: ['Qoʻllanmalar', 'Guides', 'Руководства'],
    items: [
      {
        label: ['Kalit bilan kirish', 'Login with a key', 'Вход по ключу'],
        link: 'guides/desktop-login',
      },
      {
        label: ['Hujjat imzolash', 'Sign documents', 'Подпись документов'],
        link: 'guides/sign-documents',
      },
      {
        label: ['Koʻp imzoli hujjat', 'Multi-signature', 'Несколько подписей'],
        link: 'guides/multi-signature',
      },
      {
        label: ['Chrome: mahalliy tarmoq', 'Chrome local network access', 'Chrome: локальная сеть'],
        link: 'guides/local-network-access',
      },
    ],
  },
  {
    label: ['Misollar', 'Examples', 'Примеры'],
    items: [
      { label: ['Barcha misollar', 'All examples', 'Все примеры'], link: 'examples/' },
      { label: ['API kontrakti', 'API contract', 'API-контракт'], link: 'examples/contract' },
    ],
  },
  {
    label: ['Maʼlumotnoma', 'Reference', 'Справочник'],
    items: [
      {
        label: ['Hooks va composables', 'Hooks and composables', 'Хуки и composables'],
        link: 'reference/composables',
      },
      { label: ['Paketlar', 'Packages', 'Пакеты'], link: 'reference/packages' },
      {
        label: ['E-IMZO plaginlari', 'E-IMZO plugins', 'Плагины E-IMZO'],
        link: 'reference/plugins',
      },
      { label: ['Xatolar', 'Errors', 'Ошибки'], link: 'reference/errors' },
      {
        label: ['imzo-agnost dan oʻtish', 'Migrate from imzo-agnost', 'Переход с imzo-agnost'],
        link: 'migrate',
      },
      { label: ['Muammolar', 'Troubleshooting', 'Решение проблем'], link: 'troubleshooting' },
    ],
  },
];

const index = (locale: Locale): number => LOCALES.indexOf(locale);
const prefix = (locale: Locale): string => (locale ? `/${locale}/` : '/');
const exists = (locale: Locale, link: string): boolean =>
  existsSync(join(PAGES, locale, link.endsWith('/') ? `${link}index.md` : `${link}.md`));

function sidebar(locale: Locale): DefaultTheme.SidebarItem[] {
  return SIDEBAR.map((group) => ({
    text: group.label[index(locale)],
    collapsed: group.collapsed ?? false,
    items: group.items.map((item) => {
      const own = exists(locale, item.link);
      const target = own ? locale : 'en';
      return {
        text: item.label[index(locale)] + (own ? '' : ' (EN)'),
        link: `${prefix(target)}${item.link}`,
      };
    }),
  }));
}

const NAV: Record<Locale, DefaultTheme.NavItem[]> = {
  '': [
    { text: 'Boshlash', link: '/start/quickstart' },
    { text: 'Frontend', link: '/frameworks/react' },
    { text: 'Backend', link: '/frameworks/node-express' },
    { text: 'Misollar', link: '/examples/' },
    { text: 'API', link: '/reference/composables' },
  ],
  en: [
    { text: 'Start', link: '/en/start/quickstart' },
    { text: 'Frontend', link: '/en/frameworks/react' },
    { text: 'Backend', link: '/en/frameworks/node-express' },
    { text: 'Examples', link: '/en/examples/' },
    { text: 'API', link: '/en/reference/composables' },
  ],
  ru: [
    { text: 'Начало', link: '/ru/start/quickstart' },
    { text: 'Фронтенд', link: '/en/frameworks/react' },
    { text: 'Бэкенд', link: '/en/frameworks/node-express' },
    { text: 'Примеры', link: '/en/examples/' },
    { text: 'API', link: '/en/reference/composables' },
  ],
};

const UI: Record<Locale, Partial<DefaultTheme.Config>> = {
  '': {
    outline: { label: 'Shu sahifada', level: [2, 3] },
    docFooter: { prev: 'Oldingi', next: 'Keyingi' },
    lastUpdated: { text: 'Yangilangan' },
    editLink: { pattern: `${REPO}/edit/main/apps/docs/pages/:path`, text: 'GitHub da tahrirlash' },
    returnToTopLabel: 'Yuqoriga',
    sidebarMenuLabel: 'Menyu',
    darkModeSwitchLabel: 'Mavzu',
    langMenuLabel: 'Til',
    notFound: { title: 'Sahifa topilmadi', quote: 'Bunday sahifa yoʻq.', linkText: 'Bosh sahifa' },
  },
  en: {
    editLink: { pattern: `${REPO}/edit/main/apps/docs/pages/:path`, text: 'Edit on GitHub' },
  },
  ru: {
    outline: { label: 'На этой странице', level: [2, 3] },
    docFooter: { prev: 'Назад', next: 'Далее' },
    lastUpdated: { text: 'Обновлено' },
    editLink: {
      pattern: `${REPO}/edit/main/apps/docs/pages/:path`,
      text: 'Редактировать на GitHub',
    },
    returnToTopLabel: 'Наверх',
    sidebarMenuLabel: 'Меню',
    darkModeSwitchLabel: 'Тема',
    langMenuLabel: 'Язык',
  },
};

const SEARCH_UZ = {
  button: { buttonText: 'Qidirish', buttonAriaLabel: 'Qidirish' },
  modal: {
    displayDetails: 'Batafsil',
    resetButtonTitle: 'Tozalash',
    backButtonTitle: 'Yopish',
    noResultsText: 'Hech narsa topilmadi',
    footer: { selectText: 'tanlash', navigateText: 'oʻtish', closeText: 'yopish' },
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'ImzoKit',
  alternateName: ['E-IMZO SDK', 'imzo-agnost'],
  description:
    'Open-source E-IMZO toolkit for Uzbekistan: electronic digital signature (ERI) in the browser, on phones with the ID card, and server-side verification with e-imzo-server.',
  codeRepository: REPO,
  programmingLanguage: ['TypeScript', 'JavaScript'],
  license: 'https://opensource.org/licenses/ISC',
  keywords: 'E-IMZO, imzo, ERI, ЭЦП, elektron imzo, ID-karta, e-imzo-server, Uzbekistan',
};

const verification: HeadConfig[] = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['yandex-verification', process.env.YANDEX_VERIFICATION],
]
  .filter((entry): entry is [string, string] => Boolean(entry[1]))
  .map(([name, content]) => ['meta', { name, content }]);

export default defineConfig({
  title: 'ImzoKit',
  titleTemplate: ':title · ImzoKit — E-IMZO SDK',
  description:
    'E-IMZO elektron raqamli imzo (ERI) uchun ochiq kodli toʻplam: brauzer, mobil ID-karta va e-imzo-server.',
  base: BASE,
  srcDir: 'pages',
  cleanUrls: true,
  lastUpdated: true,
  metaChunk: true,
  sitemap: { hostname: `${SITE}${BASE}` },
  srcExclude: ['**/README.md'],

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${BASE}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#0b6bcb' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'ImzoKit' }],
    ['meta', { property: 'og:image', content: `${SITE}${BASE}og.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${SITE}${BASE}og.png` }],
    ['script', { type: 'application/ld+json' }, JSON.stringify(JSON_LD)],
    ...verification,
  ],

  /** Per page: canonical URL, hreflang alternates and Open Graph text. */
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return [];
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
    const locale: Locale = path.startsWith('en/') ? 'en' : path.startsWith('ru/') ? 'ru' : '';
    const bare = locale ? path.slice(locale.length + 1) : path;
    const url = (l: Locale) => `${SITE}${BASE}${l ? `${l}/` : ''}${bare}`;
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url(locale) }],
      ['meta', { property: 'og:url', content: url(locale) }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      [
        'meta',
        { property: 'og:locale', content: { '': 'uz_UZ', en: 'en_US', ru: 'ru_RU' }[locale] },
      ],
    ];
    for (const l of LOCALES) {
      if (exists(l, bare || 'index') || (bare === '' && exists(l, 'index'))) {
        head.push(['link', { rel: 'alternate', hreflang: HREFLANG[l], href: url(l) }]);
      }
    }
    head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: url('') }]);
    return head;
  },

  /** robots.txt points at the sitemap of wherever the site is deployed. */
  buildEnd({ outDir }) {
    writeFileSync(
      join(outDir, 'robots.txt'),
      `User-agent: *\nAllow: /\n\nSitemap: ${SITE}${BASE}sitemap.xml\n`,
    );
  },

  locales: {
    root: {
      label: 'Oʻzbekcha',
      lang: 'uz',
      themeConfig: { nav: NAV[''], sidebar: sidebar(''), ...UI[''] },
    },
    en: {
      label: 'English',
      lang: 'en',
      title: 'ImzoKit',
      description:
        'Open-source E-IMZO toolkit: digital signatures in the browser, on phones with the ID card, and e-imzo-server verification.',
      themeConfig: { nav: NAV.en, sidebar: sidebar('en'), ...UI.en },
    },
    ru: {
      label: 'Русский',
      lang: 'ru',
      title: 'ImzoKit',
      description:
        'Открытый набор для E-IMZO: электронная подпись (ЭЦП) в браузере, на телефоне через ID-карту и проверка через e-imzo-server.',
      themeConfig: { nav: NAV.ru, sidebar: sidebar('ru'), ...UI.ru },
    },
  },

  themeConfig: {
    logo: { src: '/logo.svg', alt: 'ImzoKit' },
    socialLinks: [
      { icon: 'github', link: REPO },
      { icon: 'npm', link: 'https://www.npmjs.com/org/imzokit' },
    ],
    search: {
      provider: 'local',
      options: { locales: { root: { translations: SEARCH_UZ } } },
    },
    footer: {
      message:
        'ISC litsenziyasi · E-IMZO — <a href="https://e-imzo.uz">e-imzo.uz</a> savdo belgisi',
      copyright: '© ImzoKit mualliflari',
    },
  },

  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    config(md) {
      md.use(groupIconMdPlugin);
    },
  },

  vite: {
    plugins: [
      groupIconVitePlugin(),
      llmstxt({
        domain: SITE,
        title: 'ImzoKit — E-IMZO SDK',
        description: 'Electronic digital signature (E-IMZO) for browsers, phones and servers.',
        // AI tools read English best: llms.txt is built from the English pages only.
        ignoreFiles: [
          '*.md',
          'start/**',
          'frameworks/**',
          'guides/**',
          'reference/**',
          'examples/**',
          'ru/**',
        ],
      }) as never,
    ],
    server: { fs: { allow: ['../../..'] } },
  },
});
