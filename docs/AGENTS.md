# docs/AGENTS.md

Documentation index for AI agents. Telegraphic reference. Not a replacement for INDEX.md (full nav), AGENT_RULES.md (8 rules), or AGENT_IMPLEMENTATION_GUIDE.md (7 layers).

## OVERVIEW

- 21+ doc files across docs/ organized by domain
- Subdirs: services/ (6 microservices), libs/ (3 libraries), frontend/ (3 apps), modules/ (shared NestJS modules)
- Root docs cover project, architecture, database, API, patterns, deps, validation, onboarding, hotfix, investigation
- Primary navigator: INDEX.md

## STRUCTURE

```
docs/
├── services/         # AUTH, CMS, TELEGRAM, PAYMENT, BILLING
├── libs/             # GQL, PROTO, COMMON
├── frontend/         # APP, PUBLICATIONS, SITE
├── modules/          # Shared NestJS modules
├── INDEX.md          # Full navigation (start here)
├── AGENT_RULES.md    # 8 detailed agent rules
├── AGENT_IMPLEMENTATION_GUIDE.md  # 7-layer feature guide
├── ONBOARDING.md     # Setup, env, quick start
├── VALIDATION.md     # Pre/post task gates
├── DEPENDENCIES.md   # Dep status + update workflow
└── 14 more files     # ARCHITECTURE, PROJECT, APPS, DATABASE, API, etc.
```

## ENTRY POINTS

- **New to project**: ONBOARDING.md (setup, env, quick start)
- **Adding feature**: INDEX.md -> AGENT_IMPLEMENTATION_GUIDE.md (7 layers: Gel -> Astro)
- **Agent rules**: AGENT_RULES.md (8 rules: read docs, update docs, code > docs, workflow, deps, no trash, 4-5 files, camelCase)
- **Validation**: VALIDATION.md (8-step gate: pre-task through done criteria)
- **Dependencies**: DEPENDENCIES.md (versions, update strategy, risk levels)

## WHERE TO LOOK

| Domain | Overview file | Per-service docs |
|--------|--------------|-----------------|
| Backend services | services/SERVICES.md | AUTH, CMS, TELEGRAM, PAYMENT, BILLING |
| Libraries | libs/LIBS.md | GQL, PROTO, COMMON |
| Frontend apps | frontend/FRONTEND.md | APP, PUBLICATIONS, SITE |
| Shared modules | modules/MODULES.md | (single overview file) |

## CONVENTIONS

- **Code > docs**: When docs contradict code, update docs to match reality
- **8 rules** (AGENT_RULES.md): read before work, update after, minimal workflow, deps workflow, no trash, 4-5 file limit, camelCase + EdgeQL/ESDL convention
- **7 layers** (AGENT_IMPLEMENTATION_GUIDE.md): Gel Schema -> EdgeQL Query -> Proto -> Service Layer -> API Gateway -> GraphQL Client -> Astro Frontend
- **camelCase mandatory**: TypeScript variables, ESDL fields, EdgeQL params. snake_case in own code is a bug
- **Validate before and after**: pre-task clean tree, post-task git status empty (see VALIDATION.md)

## ANTI-PATTERNS

- **Backward deletion**: Frontend query references missing backend -> add Resolver/proto/module, never delete the query
- **Frontend before backend**: Always write Resolver -> build -> codegen before writing frontend query
- **Skipping docs read**: Read relevant docs before every task, even if you know the service
- **Skipping regeneration**: After proto/edgeql/gql changes, pnpm generate is required. Missing it breaks the codegen chain
- **Batch overreach**: 4-5 files max per pass. More files means split into subtasks

## COMMANDS

```
pnpm lint                  # ESLint across all packages
pnpm generate              # Proto + EdgeQL + GQL codegen
pnpm build:sequential      # Layer-by-layer: proto -> modules -> services
pnpm start:dev             # All dev servers concurrently
pnpm --filter <pkg> ...    # Scope commands to single package
```

## NOTES

- Root AGENTS.md covers agent workflow, branch naming, commit conventions
- INDEX.md is the full navigation table with per-role guidance
- AGENT_RULES.md expands all 8 rules with examples and troubleshooting
- AGENT_IMPLEMENTATION_GUIDE.md provides real code snippets for every layer
- docs/ is a living tree -- update it whenever code changes
- Pre-existing empty doc stubs exist for some services; document as you work
