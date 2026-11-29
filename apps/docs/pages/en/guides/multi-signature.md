---
title: "Multiple signatures"
description: "Combine PKCS#7 signatures when several people sign one document: verify each, compare the bytes, join step by step with /frontend/pkcs7/join."
---

<<< @/../snippets/code/multiSign.ts [Backend]

`joinAndVerify` follows the procedure from the official docs: verify each signature, compare its document with the reference bytes, join one at a time, and verify every intermediate result.
