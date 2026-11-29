# Contributing to ImzoKit

Thank you for helping. Issues and pull requests in Uzbek, Russian or English are welcome.

## Setup

1. Install Node.js 26 (`nvm use`) and pnpm 12 (`corepack enable`).
2. `pnpm install`
3. `pnpm build && pnpm test`

## Principles

- **Small, single-purpose modules.** One responsibility per file; packages depend downward only
  (`gost`, `protocol` → `transport` → `desktop`, `mobile`, `server` → `core` → adapters).
- **No runtime dependencies** in the base and engine packages.
- **Fast paths stay allocation-free.** Benchmark before and after when touching `@imzokit/gost`.
- **Never guess the protocol.** Behaviour must come from the official docs, the `apidoc` snapshot or a recorded
  reply. Add a test vector or fixture for anything new.
- **Typed errors.** Throw `ImzoError` with a stable `code`; keep E-IMZO's original text in `reason`.

## Checks

`pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm codegen:check` must pass. The pre-commit hook (lefthook)
formats with Biome and lints with oxlint.

## Changesets

For any change users will notice, run `pnpm changeset` and commit the generated file.

## Updating to a new E-IMZO version

1. On a computer with E-IMZO: `npx imzokit apidoc --out spec/apidoc`
2. `pnpm codegen` and `pnpm --filter @imzokit/docs build`
3. Review the generated diff and add response overlays in `packages/protocol/src/responses.ts` if needed.
