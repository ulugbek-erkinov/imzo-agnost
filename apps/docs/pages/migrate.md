---
title: "imzo-agnost dan ImzoKit ga oʻtish"
description: "imzo-agnost 1.x dan ImzoKit ga bosqichma-bosqich oʻtish: @imzokit/compat bilan darhol ishlatish, keyin zamonaviy API ga oʻtkazish va avtomatik codemod."
---

imzo-agnost paketi ImzoKit ga aylandi. Eski kod birinchi kundan ishlashda davom etadi.
1. Importni almashtiring (yoki `npx imzokit migrate ./src --write`):

   <<< @/../snippets/code/migrateCompat.diff

2. Konsoldagi ogohlantirishlar qaysi chaqiruvlar eskirganini koʻrsatadi. Ularni bittadan yangilang:

   <<< @/../snippets/code/migrateModern.ts

3. `sessionManager` va localStorage dagi kalit IDlarini olib tashlang: ImzoKit ularni faqat xotirada saqlaydi (`KeyRing`).
4. Brauzerdagi PKCS#7 tekshiruvini backendga oʻtkazing: `server.verifyAttached()`.
<<< @/../snippets/code/migrateCli.sh
