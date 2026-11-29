---
title: "E-IMZO with Nuxt"
description: "E-IMZO in Nuxt 4: a client plugin, a Nitro proxy and the Vue composables."
---

# E-IMZO with Nuxt

Nuxt uses `@imzokit/vue`. E-IMZO lives in the browser, so the plugin is a `.client.ts` file; the `/frontend/*` proxy is a Nitro server route.

<<< @/../snippets/code/nuxtPlugin.ts [plugins/imzokit.client.ts]

<<< @/../snippets/code/nuxtProxy.ts [server/routes/frontend/[...path].ts]

In components use the composables from the Vue page: [Vue](/en/frameworks/vue).
