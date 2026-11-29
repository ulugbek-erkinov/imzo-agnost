---
title: "Migrate from imzo-agnost"
description: "Move from imzo-agnost 1.x to ImzoKit step by step: keep working immediately with @imzokit/compat, then switch to the modern API, with an automatic codemod."
---

The imzo-agnost package is now ImzoKit. Existing code keeps working from day one.
1. Swap the import (or run `npx imzokit migrate ./src --write`):

   <<< @/../snippets/code/migrateCompat.diff

2. Console warnings show which calls are deprecated. Update them one at a time:

   <<< @/../snippets/code/migrateModern.ts

3. Remove `sessionManager` and key ids in localStorage: ImzoKit keeps them in memory only (`KeyRing`).
4. Move PKCS#7 verification from the browser to your backend: `server.verifyAttached()`.
<<< @/../snippets/code/migrateCli.sh
