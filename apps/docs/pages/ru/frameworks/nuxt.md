---
title: "E-IMZO в Nuxt"
description: "E-IMZO в Nuxt 4: client-плагин, прокси Nitro и composables Vue."
---

# E-IMZO в Nuxt

Nuxt использует `@imzokit/vue`. E-IMZO работает только в браузере, поэтому плагин — файл `.client.ts`, а прокси `/frontend/*` — серверный маршрут Nitro.

<<< @/../snippets/code/nuxtPlugin.ts [plugins/imzokit.client.ts]

<<< @/../snippets/code/nuxtProxy.ts [server/routes/frontend/[...path].ts]

В компонентах используйте composables со страницы Vue: [Vue](/ru/frameworks/vue).
