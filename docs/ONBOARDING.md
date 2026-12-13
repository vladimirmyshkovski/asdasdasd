# Project Onboarding

This document is the starting point for anyone working on this codebase — human contributor or AI agent. It has three parts:

1. **TL;DR** — condensed scenarios from the Agent Implementation Guide for quick reference
2. **Getting Started** — project overview, directory structure, and how to run things
3. **Agent Quick Reference** — required reading, GitFlow, and the "no trash" rule (see `docs/AGENT_RULES.md`)

For full implementation details, see `docs/AGENT_IMPLEMENTATION_GUIDE.md`.

---

# Part 1: TL;DR — Common Implementation Scenarios

This section condenses the most frequent tasks. Follow the steps in order. Skip nothing.

## Scenario A: Adding a Field to Gel

Gel is the PostgreSQL-backed database. All data models live in `dbschema/default.esdl`.

**File:** `apps/backend/cms-service/dbschema/default.esdl`

**Add a scalar field to an existing type:**

```sql
type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
  required priority: int32 {
    default := 0;
  }
}
```

**Add a computed property:**

```sql
totalOrdersCount := count(.orders);
completedOrdersCount := count(.completedOrders);
```

**Add an enum:**

```sql
scalar type PublicationStatus extending enum<
  Archived,
  Created,
  Planned,
  Published
>;
```

**After editing:** Run `pnpm --filter cms-service generate:edgeql` to regenerate typed queries.

---

## Scenario B: Adding a Service Method

Each backend service (cms, auth, telegram, payment) follows the same layered pattern:

```
Controller → Service → DBProvider → Gel
```

**Files to touch (in order):**

1. `apps/backend/cms-service/src/publication/provider/db.provider.ts` — database access
2. `apps/backend/cms-service/src/publication/publication.service.ts` — business logic
3. `apps/backend/cms-service/src/publication/publication.controller.ts` — gRPC entry point

**DBProvider pattern:**

```typescript
@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPublication(request: CreatePublicationInputDto): Promise<CreatePublicationOutputDto> {
    const { id } = await createPublication(this.$gel.client, {
      contentId: request.contentId,
      planId: request.planId,
      channelId: request.channelId,
      startDate: toEdgedbDate(new Date()),
      endDate: toEdgedbDate(new Date()),
      status: 'Created',
    });
    return { id };
  }
}
```

**Service pattern:**

```typescript
@Injectable()
export class PublicationService {
  constructor(
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly contentService: ContentService,
  ) {}

  async createPublication(request: CreatePublicationRequestDto): Promise<CreatePublicationOutputDto> {
    const { id } = await this.publicationDatabaseProvider.createPublication(request);
    return { id };
  }
}
```

---

## Scenario C: Adding a GraphQL Query

The GraphQL schema exists in three representations that must stay in sync:

```
1. NestJS Decorators (code-first)  →  2. schema.gql (auto-generated)  →  3. __generated__/ (codegen)
```

**Order of operations (mandatory):**

```
1. Write Resolver + Model with @ObjectType, @Query, @Mutation decorators
2. pnpm --filter @kvads/api-gateway build && \
   pnpm --filter @kvads/api-gateway schema:generate   (writes schema.gql)
3. pnpm --filter @kvads/gql generate       (generates __generated__/)
4. Write frontend query in libs/gql/src/api/...
5. Use query in Astro page
```

**Resolver example:**

```typescript
@Resolver(() => PublicationModel)
export class PublicationResolver {
  @Query(() => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.getPublicationById({ id });
    return success;
  }
}
```

**GraphQL Model:**

```typescript
@ObjectType()
export class PublicationModel implements Publication {
  @Field(() => ID)
  id: string;

  @Field(() => PlanModel)
  plan: PlanModel;

  @Field(() => String)
  status: PublicationStatus;
}
```

**Frontend query:**

```typescript
import { gql } from '../../../../__generated__';
import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';

const GET_PUBLICATION_BY_ID = gql(`
  query getPublicationById($id: ID!) {
    getPublicationById(id: $id) {
      id,
      status,
      plan { id, name }
    }
  }
`);

export const getPublicationById = async (variables: QueryGetPublicationByIdArgs, options: { token: string }) => {
  const { data } = await client.query({ query: GET_PUBLICATION_BY_ID, variables, context: { headers: { Authorization: `Bearer ${options.token}` } } });
  return data.getPublicationById;
};
```

**Common error:** Writing a frontend query before the backend Resolver exists. This causes `pnpm build` to fail with "Type 'Query' has no field 'X'". Fix: follow the order above. Never delete frontend code — fill in the backend layers instead.

---

## Scenario D: Adding a Proto (gRPC)

Proto files define the contract between API Gateway and backend services.

**File:** `libs/proto/src/source/proto/cms/publication.proto`

**Service definition:**

```protobuf
service PublicationService {
  rpc CreatePublication (CreatePublicationRequest) returns (CreatePublicationResponse) {}
  rpc GetPublicationById (GetPublicationByIdRequest) returns (GetPublicationByIdResponse) {}
}
```

**Request/Response:**

```protobuf
message CreatePublicationRequest {
  string id = 1;
  string planId = 2;
  optional string channelId = 3;
}

message CreatePublicationResponse {
  oneof response {
    CreatePublicationSuccessResponse success = 1;
    CreatePublicationErrorResponse error = 2;
  }
}
```

**Error enum:**

```protobuf
enum PublicationServiceErrorCode {
  PUBLICATION_DOES_NOT_EXIST = 0;
  PLAN_DOES_NOT_EXIST = 1;
  CONTENT_DOES_NOT_EXIST = 2;
}
```

**After editing:** Run `pnpm --filter @kvads/proto generate:proto:cms`

---

## The Anti-Pattern to Avoid: Backward Deletion

**Never delete upper-layer code when lower layers are incomplete.**

Wrong approach:
```
1. Write frontend query
2. Write Astro page
3. pnpm build fails: "no field 'getOrganizations'"
4. ✗ Delete the query and page — problem "solved"
```

Correct approach (backward-fill):
```
1. Write frontend query (same)
2. Write Astro page (same)
3. pnpm build fails: "no field 'getOrganizations'"
4. ✓ Check Resolver exists → Add Resolver if missing
   → Check schema.gql updated → Run pnpm --filter @kvads/api-gateway schema:generate
   → Check __generated__/ → Run pnpm generate if needed
   → Check gRPC client registration if needed
```

**If a frontend query references a non-working GraphQL operation, the problem is in the backend layers — not the frontend. Fill in the backend.**

---

## Definition of Done

**Before marking a task complete, all three checks must pass:**

1. **GraphQL operation returns real data** — `curl` against `localhost:3000/graphql` returns `data.*` without `errors[]`
2. **Frontend page renders real data** — open the page, see actual rows, not "Loading..." or HTTP 500
3. **Integration test or manual smoke passes** — run `pnpm --filter <service> test:e2e` or walk through the key user flow manually

"Files created" does not mean "task complete." If any check fails, the task is not done.

---

# Part 2: Getting Started

## What This Project Is

A monorepo combining three technologies:

- **NestJS** — backend API services (api-gateway, cms-service, auth-service, telegram-service, payment-service)
- **Astro** — frontend web application (`apps/frontend/app`)
- **Gel** — PostgreSQL-backed database with EdgeQL queries

The architecture flows from user browser through Astro frontend, through the API Gateway (GraphQL + REST), to individual microservices, to Gel.

```
User (Browser)
    ↓
Astro Frontend
    ↓
API Gateway (GraphQL + REST)
    ↓
Microservices (cms, auth, telegram, payment)
    ↓
Gel (PostgreSQL)
```

## Directory Structure

```
apps/
├── backend/
│   ├── api-gateway/          # GraphQL + REST gateway (NestJS)
│   ├── cms-service/           # CMS microservice (NestJS + Gel)
│   ├── auth-service/          # Auth microservice
│   ├── telegram-service/      # Telegram integration
│   ├── payment-service/       # Payment integration
│   └── database/             # Gel project init
│
├── frontend/
│   └── app/                  # Astro web app (pages, components, layouts)
│
packages/                      # (if any shared packages)

modules/                      # Shared NestJS modules

libs/
├── gql/                      # @kvads/gql — GraphQL client with codegen
├── proto/                    # @kvads/proto — gRPC definitions
└── common-module/             # @kvads/common-module — shared utilities

docs/
├── services/                 # Service-specific docs (AUTH.md, CMS.md, etc.)
├── libs/                     # Library docs (GQL.md, PROTO.md, etc.)
├── frontend/                 # Frontend docs (APP.md, PUBLICATIONS.md, etc.)
├── AGENT_IMPLEMENTATION_GUIDE.md  # Full implementation guide
├── ARCHITECTURE.md           # System architecture
├── PROJECT.md                # Project overview
├── APPS.md                   # All applications
├── DATABASE.md               # Database schema
├── API.md                    # API documentation
├── INDEX.md                  # This documentation index
└── VALIDATION.md             # Pre/post-task checklists
```

## How to Start

**1. Install dependencies:**

```bash
pnpm install
```

**2. Set up the database:**

```bash
cd apps/backend/database
gel project init
gel instance credentials --json
```

Link each microservice to the database:

```bash
cd apps/backend/${SERVICE_NAME}
gel instance link
gel project init
```

**3. Start services:**

```bash
# API Gateway (GraphQL + REST)
pnpm --filter api-gateway start:dev &

# CMS Service
pnpm --filter cms-service start:dev &

# Frontend
pnpm --filter @kvads/app start:dev &
```

**4. Verify everything works:**

- API Gateway: `http://localhost:3000/graphql`
- Frontend: `http://localhost:4321`
- Run `pnpm lint` to check for issues

## Where to Find Documentation

Start with `docs/INDEX.md` — it is the navigator for all documentation.

| If you need... | Open... |
|----------------|---------|
| Project overview | `docs/PROJECT.md` |
| Architecture and data flow | `docs/ARCHITECTURE.md` |
| How to add a feature (AI guide) | `docs/AGENT_IMPLEMENTATION_GUIDE.md` |
| All applications | `docs/APPS.md` |
| Database schema | `docs/DATABASE.md` |
| API details | `docs/API.md` |
| Service-specific docs | `docs/services/SERVICE_NAME.md` |
| Library docs | `docs/libs/LIBRARY_NAME.md` |
| Frontend docs | `docs/frontend/APP_NAME.md` |

---

# Part 3: Agent Quick Reference

## Required Reading Before Work

Before starting any task, read these three files:

1. **`AGENTS.md`** — agent workflow and conventions (quick-start). For detailed rules (documentation workflow, dependency management, trash cleanup), see **`docs/AGENT_RULES.md`**.
2. **`CONTRIBUTING.md`** — git workflow, branch naming, commit conventions, and PR process.
3. **`TASKS/_WORKFLOW.md`** — how to create tasks, branch rules, task numbering, and LLM-agent governance.

If you are adding a feature, also read **`docs/AGENT_IMPLEMENTATION_GUIDE.md`** for the full layer-by-layer implementation pattern.

## GitFlow

```
Branch naming:   feature/{N}-{slug}
                 hotfix/*

Commit format:   <type>(<scope>): {N} {title}
                 feat(cms): #42 add publication filter
                 fix(auth): #38 correct token expiry

PR format:       {N}: {title}

Branch → target:
  feature/{N}-{slug} → develop
  hotfix/* → master AND develop
```

**Never push directly to `master` or `develop`.** Always go through a PR.

## Rule 6: Don't Leave Trash

This is the most-failed rule. Check it before and after every task.

**After completing a task (or before handing off to another agent), the working copy must be clean:**

- `git status --porcelain` returns nothing
- No uncommitted changes
- No untracked files you created
- No auto-generated files sitting in the working directory

**If you see a file in `git status` that you did not create intentionally:** Stop. Determine its origin. If it is auto-generated, add it to `.gitignore`. If it is someone else's work, do not touch it.

**How to recognize auto-generated files:**
- Filename contains `.generated.`, `.auto.`, `__generated__`
- Ends with `.interfaces.ts`, `.pb.ts`, `.pb.js`
- Contains `// AUTO-GENERATED` or `// DO NOT EDIT` header
- Appeared after `pnpm install`, `pnpm generate`, or `pnpm build`

**What to do with different file types:**

| File type | Action |
|-----------|--------|
| My uncommitted changes | Commit them |
| Auto-generated (new) | Add to `.gitignore` |
| Auto-generated (already tracked) | `git rm --cached <file>` |
| Someone else's changes | Ask the owner, do not touch |
| Drafts, temp files | `git stash --include-untracked` or delete |

**Before starting:** See `docs/VALIDATION.md` → "0. Pre-task checklist"  
**After finishing:** See `docs/VALIDATION.md` → "7. Post-task gate"

---

## Quick Command Reference

```bash
# Install
pnpm install

# Build all
pnpm build

# Lint
pnpm lint

# Start specific service
pnpm --filter api-gateway start:dev
pnpm --filter cms-service start:dev
pnpm --filter @kvads/app start:dev

# Generate code
pnpm --filter cms-service generate:edgeql       # Gel queries
pnpm --filter @kvads/proto generate:proto:cms   # Proto files
pnpm --filter @kvads/gql generate               # GraphQL codegen

# Git
git checkout -b feature/{N}-{slug}
git add .
git commit -m "feat(scope): #N title"
git push origin feature/{N}-{slug}
```

---

**Last updated:** 2026-06-14
