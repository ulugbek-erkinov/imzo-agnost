---
title: "Chrome Local Network Access"
description: "Since Chrome 147, a site must ask permission before connecting to E-IMZO on 127.0.0.1. How to explain it, recover when it is denied, and pre-approve it in companies."
---

Chrome 142 (October 2025) started asking permission for requests to the local network, and Chrome 147 (April 2026) extended this to WebSockets. E-IMZO runs on `127.0.0.1`, so every public site now triggers the prompt. If the user denies it, E-IMZO stops working on that site.

<<< @/../snippets/code/lna.ts
1. Before connecting, check the permission state and briefly explain why the browser will ask.
2. In the `permission-denied` state, show instructions: the lock icon in the address bar → Site settings → "Local network" → Allow, then reload.
3. On company computers, administrators can pre-approve your site through Chrome policy.
<<< @/../snippets/code/lnaPolicy.html [iframe]
