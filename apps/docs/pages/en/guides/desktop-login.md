---
title: "Log in with E-IMZO (desktop)"
description: "Log users in with their digital signature: get a challenge, sign it in E-IMZO, verify with /backend/auth. Works with PFX, ID card, BAIK and CKC."
---

The flow: the server issues a challenge → the user signs it in E-IMZO → your backend verifies it with `/backend/auth` and opens a session.

<<< @/../snippets/code/desktopLoginFront.ts [Browser]
<<< @/../snippets/code/quickstartServer.ts [Backend]

::: warning
Never cache the `/frontend/challenge` response. The ImzoKit proxy sets `Cache-Control: no-store`.
:::

When the `await using` block ends, the key is unloaded from E-IMZO (`unload_key`). To sign several times on one page, use `client.ring.get(key)`: E-IMZO then remembers the password (6 hours if the user ticks the box, otherwise 1 minute).
