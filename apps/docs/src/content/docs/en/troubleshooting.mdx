---
title: "Troubleshooting"
description: "Common E-IMZO and e-imzo-server errors: unable to decode base64, ocsp url is disallowed, status -1, -99 digest does not match, Windows ports."
---
Start with `npx imzokit doctor`: it checks Node.js, the E-IMZO version, plugins and keys.

| Error | Cause and fix |
| --- | --- |
| `unable to decode base64 string` | The Base64 has an invalid character. Do not copy values out of JSON by hand; ImzoKit does the Base64 for you. |
| `ocsp url is disallowed` | Test and production kits are mixed: a test PFX verifies only against the test VPN, a production PFX only against production. |
| status `-1` | The certificate status could not be checked, usually because the VPN is down. It is an infrastructure failure: check `/ping` and retry later. |
| `-99 Calculated digest ... does not match` | Your backend sent different bytes than the phone hashed (Base64 text, double Base64, another documentId). |
| `MessageDigests are not the same` | The signatures being joined cover different documents; one space, a BOM or a different line ending is enough. |
| E-IMZO Windows da ishga tushmayapti | The Windows dynamic TCP port range may be too narrow: as administrator, run `netsh int ipv4 set dynamicport tcp start=1025 num=64510`. |
| PERMISSION_DENIED | Chrome Local Network Access was denied. Allow "Local network" in the site settings. |