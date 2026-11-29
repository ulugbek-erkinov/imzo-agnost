---
title: "Переход с imzo-agnost"
description: "Пошаговый переход с imzo-agnost 1.x на ImzoKit: сразу работает через @imzokit/compat, затем перевод на новый API, плюс автоматический codemod."
---

Пакет imzo-agnost стал ImzoKit. Существующий код продолжает работать с первого дня.
1. Замените импорт (или выполните `npx imzokit migrate ./src --write`):

   <<< @/../snippets/code/migrateCompat.diff

2. Предупреждения в консоли показывают устаревшие вызовы. Обновляйте их по одному:

   <<< @/../snippets/code/migrateModern.ts

3. Уберите `sessionManager` и идентификаторы ключей из localStorage: ImzoKit хранит их только в памяти (`KeyRing`).
4. Перенесите проверку PKCS#7 из браузера на бэкенд: `server.verifyAttached()`.
<<< @/../snippets/code/migrateCli.sh
