# Task #237: regenerate the committed api-gateway GraphQL schema

**Status**: Done
**Branch**: `feature/237-schema-gql`
**Source**: `apps/backend/api-gateway/src/schema.gql` is the input for
`libs/gql` codegen but was last regenerated in June. It still describes
`account` fields, the `…ByTelegramAppId` query and `ID!` code ids, while the
gateway now exposes `organizationId`, the actor-based query and `String!` ids
(plus the billing/apikey surface that never reached the file).

## Problem

- Codegen types are derived from a six-month-old snapshot, so the frontend is
  checked against a schema the gateway no longer serves.
- The only regeneration path is `NODE_ENV=production` inside `main.ts`, which
  also demands TLS material and starts the server.
- Nothing in CI notices when the snapshot drifts.

## Plan

1. Add `apps/backend/api-gateway/scripts/generate-schema.cjs`:
   boots `AppModule` with `NestFactory.create` + `app.init()` (no listen, no
   TLS/secret requirements), reads `GraphQLSchemaHost`, writes
   `src/schema.gql` with the generated-file header.
2. Add `"schema:generate"` to the gateway `package.json` (runs on `dist/`,
   i.e. after `nest build`).
3. Regenerate `schema.gql`, run `pnpm --filter @kvads/gql generate` and fix
   the document/type fallout:
   - `getPublicationEmojisOrderExecutionsByTelegramAppId` →
     `getPublicationEmojisOrderExecutionsByActor(actor: ActorInput!)`,
   - `account` → `organizationId` on Telegram apps/channels and payment
     invoices,
   - `$id: ID!` → `String!` in `sendCodeById`/`verifyCodeById`,
   - whatever `astro check`/`pnpm build:sequential` surfaces after the types
     change.
4. Quality Gate drift gate in the Build job: `schema:generate` then
   `git diff --exit-code -- apps/backend/api-gateway/src/schema.gql`.
5. Keep `main.ts` behaviour (production boot still writes the file); the
   script is the non-production path.

## Done criteria

- `schema.gql` matches what the current `AppModule` produces.
- `pnpm --filter @kvads/gql generate` succeeds with no validation errors.
- App `check`, site `check`, `build:sequential` and `pnpm lint` pass.
- CI fails when the committed schema drifts from the code.

## Result (PR #287, squash `91ae34a33`)

- `scripts/generate-schema.cjs` boots `AppModule` without listen/TLS and
  writes `src/schema.gql`; production bootstrap still writes it without the
  generated-file header.
- `schema.gql` regenerated (+142/−11): billing/apikey types, `ActorInput`,
  `organizationId`, `String!` ids for send/verify code.
- Codegen validation errors 8 → 0; 8 query helpers and 7 app pages updated
  (execution mutations now take `actor`, channels carry `organizationId`).
- Quality Gate Build runs `build` + `schema:generate` + `git diff --exit-code`
  after `build:sequential` (the gateway is not part of it).
- `docs/CONFIGURATION.md`, `docs/ONBOARDING.md`, `apps/backend/api-gateway/AGENTS.md`
  document the workflow; generator is idempotent.


## Non-goals

- Changing any resolver/model in the gateway (types are regenerated, not
  redesigned).
- Upgrading `@graphql-tools/utils` 11 → 12 (separate major).
- `publications` (Astro 3, out of scope).
