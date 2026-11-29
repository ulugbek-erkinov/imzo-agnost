---
title: "Nuxt bilan E-IMZO"
description: "Nuxt 4 da E-IMZO: client plagin, Nitro proksi va Vue composables."
---

# Nuxt bilan E-IMZO

Nuxt ichida `@imzokit/vue` ishlaydi. E-IMZO faqat brauzerda boʻlgani uchun plagin `.client.ts` faylida turadi. `/frontend/*` proksi Nitro server route sifatida yoziladi.

<<< @/../snippets/code/nuxtPlugin.ts [plugins/imzokit.client.ts]

<<< @/../snippets/code/nuxtProxy.ts [server/routes/frontend/[...path].ts]

Komponentlarda Vue sahifasidagi composable'lar ishlatiladi: [Vue](/frameworks/vue).
