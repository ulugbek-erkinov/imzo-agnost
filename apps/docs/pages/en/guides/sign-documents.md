---
title: "Sign documents and files"
description: "Sign text, JSON or PDF files with E-IMZO (attached or detached PKCS#7), add a trusted timestamp, and verify byte for byte on the backend."
---

<<< @/../snippets/code/signFront.ts [Browser]
<<< @/../snippets/code/signBack.ts [Backend]
1. `sign()` takes bytes, a string (UTF-8) or a `Blob`. ImzoKit does the Base64, so the double-encoding bug cannot happen.
2. `detached: true` leaves the file out of the PKCS#7; verify it with `verifyDetached(data, pkcs7)`.
3. Add a trusted timestamp with `timestamp()` before you archive.
4. On the backend, compare the signed bytes with the document you expect.
