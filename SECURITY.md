# Security policy

## Reporting a vulnerability

Please report security issues privately through
[GitHub private vulnerability reporting](https://github.com/ulugbek-erkinov/imzokit/security/advisories/new),
not in public issues. You will get an answer within 7 days. Fixes are released as soon as possible and
disclosed within 90 days.

## Scope

ImzoKit does not implement signing cryptography: private keys and signatures stay inside E-IMZO, the ID card
or token, and e-imzo-server. In scope:

- `@imzokit/gost` (the OzDSt 1106 hash and CRC32 used for the mobile QR code)
- the WebSocket transport to the local E-IMZO and the e-imzo-server client
- anything that could leak key ids, PKCS#7 data or `/backend/*` access to the browser

Vulnerabilities in E-IMZO or e-imzo-server themselves should go to their developer.

## Supply chain

Releases are built and published only from GitHub Actions with npm trusted publishing and provenance.
Workflow actions are pinned to commit SHAs. Install scripts are allowed only for the packages listed in
`pnpm-workspace.yaml` (`allowBuilds`), and dependencies younger than 7 days are not installed.
