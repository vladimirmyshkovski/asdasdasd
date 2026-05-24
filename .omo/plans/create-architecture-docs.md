# Plan: Create Architecture Documentation

## TL;DR

> **Goal**: Create 2 documentation files in `/docs/`
> **Doc 1**: `ARCHITECTURE.md` — полное описание архитектуры на основе кода
> **Doc 2**: `AGENT_IMPLEMENTATION_GUIDE.md` — шаблон с snippets для AI-агента

---

## Context

User wants to document the data flow from DB to user, enabling future "add field/method" tasks to be automated via AI prompts.

**Key findings from research:**
- 7 layers: EdgeDB → EdgeQL → Proto → Service → gRPC → GraphQL → Astro
- HATEOAS frontend (classic SSR, future HTMX)
- Code generation at multiple layers (EdgeQL, Proto, GraphQL codegen)

---

## Work Objectives

### Core Objective
Создать 2 документа в `/docs/`:
1. `ARCHITECTURE.md` — описание архитектуры на основе реального кода
2. `AGENT_IMPLEMENTATION_GUIDE.md` — шаблон для AI-агента с code snippets

### Concrete Deliverables
- [x] `docs/ARCHITECTURE.md` — 9-section architecture description (828 lines, verified)
- [x] `docs/AGENT_IMPLEMENTATION_GUIDE.md` — step-by-step guide with snippets, 4 scenarios (974 lines)

### User Clarifications (from discussion)
- EdgeQL generation: `pnpm generate:edgeql` в cms-service — все запросы атомарные (one query per method)
- GraphQL schema: генерируется из кода (резолверы + модели в api-gateway), не ручная
- DB queries: атомарные операции с БД
- Architecture: строгая типизация от EdgeDB до клиента

---

## Doc 1: ARCHITECTURE.md

### Structure (9 sections based on user description + code analysis)

1. **Monorepo Structure** — pnpm workspaces, apps/backend, apps/frontend, libs/
2. **Microservices Architecture** — each NestJS service is Docker-deployable
3. **Data Layer (EdgeDB)** — dbschema/default.esdl, entities, enums
4. **EdgeQL Queries & Generation** — dbqueries/, generate command, patterns
5. **Service Layer** — Controller → Service → DBProvider flow, code patterns
6. **gRPC Protocol (libs/proto)** — proto files, generation, controller binding
7. **API Gateway** — GraphQL resolvers + REST, Resolver → Service → gRPC flow
8. **GraphQL Client (libs/gql)** — query/mutation patterns, codegen
9. **Frontend (Astro)** — page structure, HATEOAS, HTMX future, GraphQL usage

### Sources to reference
- `docs/services/CMS.md` — existing CMS documentation
- `docs/libs/GQL.md` — existing GraphQL client documentation
- `docs/libs/PROTO.md` — existing proto documentation
- `docs/PATTERNS.md` — existing patterns (short)

### Style
- Russian language
- Code examples from real files (paths + snippets)
- Data flow diagram (ASCII)
- File location reference table

---

## Doc 2: AGENT_IMPLEMENTATION_GUIDE.md

### Structure

1. **Overview** — purpose, how to use
2. **Data Flow Diagram** — all 7 layers
3. **Layer-by-Layer Instructions** with code snippets:

   **Layer 1: EdgeDB Schema**
   - Where to add field
   - Syntax example (from dbschema/default.esdl)
   - Enums, computed properties patterns

   **Layer 2: EdgeQL Query**
   - Where to create query
   - Syntax example (from dbqueries/publication/*.edgeql)
   - Pagination patterns
   - Generation command

   **Layer 3: Proto**
   - Where to add RPC method
   - Syntax example (from proto/cms/publication.proto)
   - Error codes enum pattern

   **Layer 4: Service Layer**
   - Controller pattern (from cms-service/src/publication/)
   - Service pattern (business logic)
   - DBProvider pattern (EdgeQL wrapping)

   **Layer 5: API Gateway**
   - Resolver pattern
   - Service pattern (gRPC client)
   - Model pattern (GraphQL ObjectType)

   **Layer 6: GraphQL Client**
   - Query pattern (libs/gql/src/api/cms/publication/)
   - Mutation pattern
   - Barrel exports

   **Layer 7: Astro Frontend**
   - Page patterns (index, create, [id]/update)
   - Form handling
   - GraphQL call pattern
   - Shared components

4. **Scenario Examples:**
   - **Add Field**: step-by-step all layers
   - **Add Method**: step-by-step all layers
   - **Add Toggle/Boolean**: step-by-step all layers
   - **Add Computed Property** (EdgeDB links/relations): step-by-step all layers

5. **Generation Commands Reference**
   - EdgeQL: `pnpm generate:edgeql` (в cms-service)
   - Proto: `pnpm generate:proto:cms` (или `pnpm generate` для всех)
   - GraphQL codegen: `pnpm generate` (в libs/gql)

6. **File Location Quick Reference Table**

---

## Must Have
- Russian language
- Real code snippets (not placeholder)
- All 3 scenarios covered (Add Field, Add Method, Add Toggle)
- Clear layer correspondence

### Must NOT Have
- Generic descriptions without code
- Outdated info from old sessions

---

6. **File Location Quick Reference Table**
```
| Layer | Path Pattern |
|-------|--------------|
| EdgeDB Schema | apps/backend/{service}/dbschema/default.esdl |
| EdgeQL Queries | apps/backend/{service}/dbqueries/{entity}/*.edgeql |
| Proto Files | libs/proto/src/source/proto/{package}/*.proto |
| Proto Generated | @kvads/proto/dist/target/{package}/*/dto |
| Service | apps/backend/{service}/src/{entity}/{entity}.service.ts |
| DBProvider | apps/backend/{service}/src/{entity}/provider/db.provider.ts |
| Controller | apps/backend/{service}/src/{entity}/{entity}.controller.ts |
| API Resolver | apps/backend/api-gateway/src/{module}/{entity}/{entity}.resolver.ts |
| API Service | apps/backend/api-gateway/src/{module}/{entity}/{entity}.service.ts |
| GraphQL Model | apps/backend/api-gateway/src/{module}/{entity}/models/*.model.ts |
| schema.gql | apps/backend/api-gateway/src/schema.gql |
| GraphQL Client | libs/gql/src/api/{domain}/{entity}/queries|mutations/*.ts |
| Generated GQL | libs/gql/src/__generated__/gql.ts, graphql.ts |
| Astro Pages | apps/frontend/app/src/pages/cms/{entity}/index.astro |
| Shared Components | apps/frontend/app/src/components/cms/{entity}/*.astro |
```

---

## Execution Strategy

### Step 0: Verify generation commands
- Check `apps/backend/cms-service/package.json` for `generate:edgeql` script
- Check `libs/proto/package.json` for `generate:proto:*` scripts
- Check `libs/gql/package.json` for `generate` script

### Task 1: Create ARCHITECTURE.md
- Use verified file paths from explore agents
- Include GraphQL schema generation flow (from code)
- Add File Location Reference Table
- Include data flow ASCII diagram

### Task 2: Create AGENT_IMPLEMENTATION_GUIDE.md
- Include snippets for each layer (verified paths)
- Cover all 4 scenarios with step-by-step
- Add File Location Quick Reference Table
- Document generation commands exactly as they appear

---

## Files to Create/Modify

| File | Action | Content |
|------|--------|---------|
| `docs/ARCHITECTURE.md` | Create | Full architecture doc |
| `docs/AGENT_IMPLEMENTATION_GUIDE.md` | Create | Agent implementation guide |

---

## Success Criteria

- [x] `docs/ARCHITECTURE.md` exists and describes all 7 layers with real code snippets (828 lines)
- [x] GraphQL schema generation flow explained (from code, not manual)
- [x] `docs/AGENT_IMPLEMENTATION_GUIDE.md` has snippets for all 7 layers (974 lines)
- [x] All 4 scenarios documented: Add Field, Add Method, Add Toggle, Add Computed Property
- [x] File Location Quick Reference Table included
- [x] Generation commands verified (generate:edgeql, generate:proto, generate)
- [x] Russian language throughout
- [x] Run `ls docs/ARCHITECTURE.md docs/AGENT_IMPLEMENTATION_GUIDE.md` confirms both files exist