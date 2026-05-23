# Architecture Overview

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    USER (Browser)                                       │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              ASTRO FRONTEND (Astro)                                      │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  pages/cms/publications/index.astro                                               │   │
│  │  getPublicationsByPlanId() → GraphQL API → HATEOAS navigation                    │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY (GraphQL + REST)                                   │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  src/cms/publication/publication.resolver.ts                                     │   │
│  │  Resolver → Service → gRPC                                                      │   │
│  │  @UseGuards(GqlAuthGuard)                                                        │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                                    │
│                                    ▼                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  src/schema.gql (auto-generated from code)                                       │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                    │ gRPC (localhost:4002)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              CMS SERVICE (NestJS + EdgeDB)                               │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  src/publication/publication.service.ts                                          │   │
│  │  Controller → Service → DBProvider                                               │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                                    │
│                                    ▼                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  src/publication/provider/db.provider.ts                                         │   │
│  │  createPublication(), getPublicationById(), etc.                                 │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                                    │
│                                    ▼                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  dbqueries/publication/*.edgeql (atomic operations)                              │   │
│  │  pnpm generate:edgeql → TypeScript functions                                    │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              EdgeDB (PostgreSQL-backed)                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐   │
│  │  dbschema/default.esdl                                                          │   │
│  │  type Publication, type Content, type Plan, computed properties                 │   │
│  └─────────────────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
```

---

## 1. Monorepo Structure

### pnpm Workspaces

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'libs/*'
  - 'modules/*'
```

### Directory Structure

```
/
├── apps/
│   ├── backend/
│   │   ├── cms-service/           # NestJS + EdgeDB (port 4002)
│   │   ├── telegram-service/     # NestJS + Kafka/MQTT
│   │   ├── payment-service/      # NestJS + Stripe
│   │   ├── api-gateway/           # GraphQL gateway (port 4000)
│   │   └── nodejs-auth-service/   # Legacy NodeJS auth
│   └── frontend/
│       └── app/                   # Astro + React/Svelte
├── libs/
│   ├── proto/                    # ts-proto generated gRPC clients
│   ├── gql/                      # Apollo Client + codegen
│   └── common-module/            # Shared utilities
└── modules/
    ├── edgedb-module/            # EdgeDB client singleton
    └── logger-module/            # Logging utilities
```

### Key Packages

| Package | Purpose | Location |
|---------|---------|----------|
| `@kvads/proto` | gRPC client/server code | `libs/proto/src/target/` |
| `@kvads/gql` | GraphQL client | `libs/gql/src/` |
| `@kvads/edgedb-module` | EdgeDB connection | `modules/edgedb-module/` |

---

## 2. Microservices Architecture

### Service Communication

```
┌─────────────┐      gRPC (4002)      ┌─────────────┐
│  API GW     │ ──────────────────►  │  CMS        │
│  (GraphQL)  │                      │  Service    │
└─────────────┘                      └─────────────┘
       │                                     │
       │ gRPC (4003)                         │ EdgeQL
       ▼                                     ▼
┌─────────────┐                      ┌─────────────┐
│  Telegram   │                      │  EdgeDB     │
│  Service    │                      │             │
└─────────────┘                      └─────────────┘
```

### CMS Service Modules

**File:** `apps/backend/cms-service/src/`

| Module | Purpose |
|--------|---------|
| `content/` | Versioned JSON content management |
| `plan/` | Publication grouping by channel |
| `publication/` | Publishing + scheduled posting |
| `order/` | Paid actions (joins, views, emojis) |

**Proto Dependency:**

```typescript
// apps/backend/cms-service/src/publication/publication.service.ts
import { PublicationStatus } from '@kvads/proto/dist/target/cms/cms.interfaces';
import type { PublishPublicationByIdRequest } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { PublicationServiceErrorCode } from '@kvads/proto/dist/target/cms/publication/publication.pb';
```

---

## 3. Data Layer (EdgeDB)

### Schema Definition

**File:** `apps/backend/cms-service/dbschema/default.esdl`

```sql
module default {
  scalar type PublicationStatus extending enum<
    Archived,
    Created,
    Planned,
    Published
  >;

  type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
    channelId: uuid;
    postId: uuid;
    content: Content;
    required plan: Plan;
    required status: PublicationStatus {
      default := PublicationStatus.Created;
    }
    multi jobs := .<publication[is PublicationJob];
    multi orders := .<publication[is PublicationActionOrder];

    archivedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Archived ));
    createdOrders := (( select .orders filter .status = PublicationActionOrderStatus.Created ));
    completedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Completed ));

    totalOrdersCount := count(.orders);
    completedOrdersCount := count(.completedOrders);
  }

  type Content extending base::Timestamp, base::SoftDeleteble {
    required versionId: str { default := '1' };
    required raw: json;
    prev: uuid;
    next: uuid;
  }

  type Plan extending base::Timestamp, base::Event, base::SoftDeleteble {
    required channelId: uuid;
    required name: str;
    multi publications := .<plan[is Publication];
  }
}
```

### Computed Properties Example

```sql
# From PublicationActionOrder
completed := .count <= count(.executions);
totalExecutionsCount := count(.executions);
archivedExecutionsCount := count(.archivedExecutions);
```

---

## 4. EdgeQL Queries and Generation

### Generation Command

```bash
# From apps/backend/cms-service/
pnpm generate:edgeql
```

### Query Files

**File:** `apps/backend/cms-service/dbqueries/publication/createPublication.edgeql`

```edgeql
with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

insert Publication {
  channelId := <optional uuid>$channelId,
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  postId := <optional uuid>$postId,
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
  status := <PublicationStatus>$status
}
```

### Generated TypeScript Functions

**File:** `apps/backend/cms-service/src/publication/provider/db.provider.ts`

```typescript
import {
  createPublication,
  getPublicationById,
  getPublicationsByPlanChannelId,
  isPublicationDeletedById,
  switchIsDeletedPublicationById,
  updatePublicationById,
} from '@apps/backend/cms-service/edgeql/queries';

@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, startDate, endDate, postId, status } =
      request;
    const { id } = await createPublication(this.$edgedb.client, {
      contentId,
      channelId,
      planId,
      postId,
      startDate: startDate ? startDate : toEdgedbDate(new Date(Date.now())),
      endDate: endDate ? endDate : toEdgedbDate(new Date(Date.now())),
      status: status == undefined ? 'Created' : (status as PublicationStatus),
    });
    return { id };
  }

  async getPublicationById(
    request: GetPublicationByIdArgs,
    auth?: { token: string },
  ) {
    return await getPublicationById(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }
}
```

### Query Pattern (Atomic Operations)

Each method = one EdgeQL file = one atomic query:
- `dbqueries/publication/createPublication.edgeql`
- `dbqueries/publication/getPublicationById.edgeql`
- `dbqueries/publication/updatePublicationById.edgeql`
- `dbqueries/publication/switchIsDeletedPublicationById.edgeql`

---

## 5. Service Layer

### Controller → Service → DBProvider Flow

```typescript
// apps/backend/cms-service/src/publication/publication.service.ts

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly planService: PlanService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { id } = await this.publicationDatabaseProvider.createPublication(
      request,
    );

    if (startDate) {
      const callback = async () => {
        await this.publishPublicationById({ id });
      };
      this.addPublicationTask({ id, callback, date: new Date(startDate) });
      await this.publicationQueue.add('publish', { id }, { delay });
    }

    return { id };
  }

  async publishPublicationById(
    input: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.getPublicationById({ id });
      const { plan, startDate, endDate } = publication;
      const channelId = String(publication.channelId);
      const content = await this.getContentByPublication(publication);
      const files = JSON.parse(content) as FileRequestDto[];

      const { postId } = await this.publishPostAndGetOutput({
        channelId,
        files,
      });
      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        channelId,
        postId,
        status: 'Published' as unknown as PublicationStatus,
      });
      return { success: { id: postId } };
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }
}
```

---

## 6. gRPC Protocol (libs/proto)

### Proto Definition

**File:** `libs/proto/src/source/proto/cms/publication.proto`

```protobuf
service PublicationService {
  rpc CreatePublication (CreatePublicationRequest) returns (CreatePublicationResponse) {}
  rpc GetPublicationById (GetPublicationByIdRequest) returns (GetPublicationByIdResponse) {}
  rpc GetPublicationsByPlanId (GetPublicationsByPlanIdRequest) returns (GetPublicationsByPlanIdResponse) {}
  rpc PublishPublicationById(PublishPublicationByIdRequest) returns (PublishPublicationByIdResponse) {}
  rpc UnpublishPublicationById(UnpublishPublicationByIdRequest) returns (UnpublishPublicationByIdResponse) {}
}

message PublicationStatus {
  ARCHIVED = 0;
  CREATED = 1;
  PLANED = 2;
  PUBLISHED = 3;
}

message CreatePublicationRequest {
  string planId = 1;
  optional string contentId = 2;
  optional string channelId = 3;
  optional string postId = 4;
  optional string startDate = 5;
  optional string endDate = 6;
  optional string status = 7;
}

message CreatePublicationResponse {
  oneof response {
    CreatePublicationSuccessResponse success = 1;
    CreatePublicationErrorResponse error = 2;
  }
}

enum PublicationServiceErrorCode {
  PUBLICATION_DOES_NOT_EXIST = 0;
  PUBLICATION_IS_ALREADY_PUBLISHED = 9;
  PUBLICATION_NOT_HAS_CONTENT = 10;
  PASSED_OLD_CONTENT = 12;
}
```

### Generation Scripts

```json
// libs/proto/package.json
{
  "scripts": {
    "generate:proto:auth": "ts-proto ... auth/*.proto",
    "generate:proto:telegram": "ts-proto ... telegram/*.proto",
    "generate:proto:cms": "ts-proto ... cms/*.proto",
    "generate:proto:payment": "ts-proto ... payment/*.proto"
  }
}
```

### Generated Output

```
libs/proto/src/target/
├── cms/
│   ├── publication.pb.ts      # ts-proto generated
│   └── cms.interfaces.ts      # @edgedb/generate interfaces
└── telegram/
    └── channel.pb.ts
```

---

## 7. API Gateway

### GraphQL Resolver

**File:** `apps/backend/api-gateway/src/cms/publication/publication.resolver.ts`

```typescript
@Resolver(() => PublicationModel)
export class PublicationResolver {
  private readonly logger = getLogger('PublicationResolver');

  constructor(
    private readonly planService: PlanService,
    private readonly publicationService: PublicationService,
    private readonly contentService: ContentService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async createPublication(
    @Args('createPublicationData') input: CreatePublicationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    this.logger.log('createPublicationData', { ...input, account });
    try {
      const { success } = await this.publicationService.createPublication(input);
      if (success) {
        const { id } = success;
        const publication = await this.publicationService.getPublicationById({ id });
        return { ...publication.success };
      }
    } catch (error) {
      this.logger.error('error in createPublication', error);
      throw new GraphQLError('error in createPublication');
    }
  }

  @Query(() => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.getPublicationById({ id });
    return success;
  }

  @Query(() => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationsByPlanId(
    @Args('planId', { type: () => String }) planId: string,
    @Args('offset', { type: () => Number, nullable: true }) offset?: number,
    @Args('limit', { type: () => Number, nullable: true }) limit?: number,
  ) {
    const { success } = await this.publicationService.getPublicationsByPlanId({
      planId,
      offset,
      limit,
    });
    return success?.publications || [];
  }

  @ResolveField(() => PlanModel)
  async plan(@Parent() publication: PublicationModel) {
    const { id } = publication.plan;
    if (id) {
      const { success } = await this.planService.getPlanById({ id });
      if (success) return { ...success };
    }
  }
}
```

### Auto-Generated Schema

**File:** `apps/backend/api-gateway/src/schema.gql` (auto-generated)

```graphql
# THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)

type PublicationModel {
  id: String!
  content: ContentModel
  postId: String
  channelId: String
  plan: PlanModel!
  status: String!
  startDate: DateTime
  endDate: DateTime
  orders: [PublicationActionOrderModel]
}

input CreatePublicationInput {
  planId: String!
  contentId: String
  channelId: String
  postId: String
  startDate: String
  endDate: String
  status: String
}

type Query {
  getPublicationById(id: ID!): PublicationModel
  getPublicationsByPlanId(planId: String!, offset: Float, limit: Float): [PublicationModel!]!
}

type Mutation {
  createPublication(createPublicationData: CreatePublicationInput!): PublicationModel!
  updatePublicationById(updatePublicationData: UpdatePublicationInput!): PublicationModel!
  deletePublicationById(id: ID!): DeletePublicationOutput!
}
```

---

## 8. GraphQL Client (libs/gql)

### Client Setup

**File:** `libs/gql/src/api/client.ts`

```typescript
import { ApolloClient, InMemoryCache } from '@apollo/client';

const GRAPHQL_API_URL = process.env['GRAPHQL_API_URL'] || 'http://localhost:4000/graphql';

export const client = new ApolloClient({
  uri: GRAPHQL_API_URL,
  cache: new InMemoryCache(),
});
```

### Query Pattern

**File:** `libs/gql/src/api/cms/publication/queries/getPublicationsByPlanId.ts`

```typescript
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_PUBLICATIONS_BY_PLAN_ID = gql(`
  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {
    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {
      id
      content { id }
      postId
      plan { id, name, startDate, endDate }
      channel { id, username }
      status
      startDate
      endDate
    }
  }
`);

export const getPublicationsByPlanId = async (
  variables: QueryGetPublicationsByPlanIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy }
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PUBLICATIONS_BY_PLAN_ID,
      variables,
      context: {
        headers: { Authorization: `Bearer ${token}` },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getPublicationsByPlan", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPublicationsByPlanId;
    }
  } catch (error) {
    console.error("Error in getPublicationsByPlan", error);
    throw new GraphQLError(message);
  }
};
```

### Mutation Pattern

**File:** `libs/gql/src/api/cms/publication/mutations/createPublication.ts`

```typescript
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const CREATE_PUBLICATION = gql(`
  mutation createPublication($createPublicationData: CreatePublicationInput!) {
    createPublication(createPublicationData: $createPublicationData) {
      id
    }
  }
`);

export const createPublication = async (
  variables: MutationCreatePublicationArgs,
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION,
      variables,
      context: {
        headers: { Authorization: `Bearer ${token}` }
      }
    });
    if (data) {
      return data.createPublication;
    }
  } catch (error) {
    console.error('Error in createPublication', error);
    throw new GraphQLError(error.message);
  }
};
```

### Code Generation

```bash
# From libs/gql/
yarn generate  # runs graphql-codegen

# Generates:
# src/__generated__/
#   graphql.ts    # All types
#   gql.ts       # DocumentNodes
```

---

## 9. Frontend (Astro)

### Page Structure

**File:** `apps/frontend/app/src/pages/cms/publications/index.astro`

```astro
---
import {
  getPublicationsByPlanId,
  getPlanById,
  getPlansByChannelId,
  getTelegramChannelsByAccount,
} from '@kvads/gql/src';
import Layout from '../../../layouts/Dashboard.astro';
import PublicationTable from '../../../components/cms/publications/PublicationTable.astro';

const token = Astro.cookies.get('edgedb-auth-token')?.value || '';
const fetchPolicy = 'network-only';

if (!token) {
  return Astro.redirect('/auth/signin');
}

const id = Astro.url.searchParams.get('planId') || '';
let publications, plan, plans = [], channels = [];

try {
  channels = await getTelegramChannelsByAccount({ token, fetchPolicy }) || [];
  channelId = channels.length > 0 ? channels[0].id : '';

  if (channelId) {
    plans = await getPlansByChannelId({ channelId }, { token, fetchPolicy });
  }

  if (id) {
    publications = await getPublicationsByPlanId(
      { planId: id },
      { token, fetchPolicy }
    ) || [];
  }
} catch (error) {
  console.error('error', error);
}
---

<Layout title="CMS plans">
  <div class="card flex-shrink-0 w-full max-w shadow-2xl bg-base-100">
    <div class="card-body">
      <form method="GET">
        <select name="planId" required class="select select-bordered">
          { plans?.map((plan) => (
            <option value={plan.id}>{ plan.name }</option>
          ))}
        </select>
        <button type="submit" class="btn btn-primary btn-outline">
          Select
        </button>
      </form>
    </div>
  </div>
  <PublicationTable planId={id} {publications} />
</Layout>
```

### HATEOAS Navigation

- Form submission navigates to same page with `?planId=X`
- Query params drive data fetching
- GraphQL queries use `fetchPolicy: 'network-only'` for fresh data

### Future HTMX Integration

The architecture supports progressive enhancement with HTMX for:
- Inline editing without full page reload
- Real-time publication status updates
- Modal dialogs for order management

---

## File Location Reference Table

| Category | File | Purpose |
|----------|------|---------|
| **EdgeDB Schema** | `apps/backend/cms-service/dbschema/default.esdl` | Type definitions, computed properties |
| **EdgeQL Queries** | `apps/backend/cms-service/dbqueries/publication/*.edgeql` | Atomic database operations |
| **DB Provider** | `apps/backend/cms-service/src/publication/provider/db.provider.ts` | EdgeQL function bindings |
| **Service** | `apps/backend/cms-service/src/publication/publication.service.ts` | Business logic, gRPC calls |
| **Proto Definition** | `libs/proto/src/source/proto/cms/publication.proto` | gRPC service contracts |
| **Proto Generated** | `libs/proto/src/target/cms/publication/*.pb.ts` | ts-proto generated code |
| **API Resolver** | `apps/backend/api-gateway/src/cms/publication/publication.resolver.ts` | GraphQL resolver |
| **GraphQL Schema** | `apps/backend/api-gateway/src/schema.gql` | Auto-generated from code |
| **GraphQL Client** | `libs/gql/src/api/cms/publication/queries/*.ts` | Apollo client queries |
| **Generated Types** | `libs/gql/src/__generated__/graphql.ts` | Codegen output (~1182 lines) |
| **Astro Page** | `apps/frontend/app/src/pages/cms/publications/index.astro` | User-facing page |

---

## Type Safety Flow

```
EdgeDB Schema (esdl)
       ↓ @edgedb/generate
   Interfaces (.interfaces.ts)
       ↓
Proto Definition (.proto)
       ↓ ts-proto
   gRPC Client (.pb.ts)
       ↓
Service (publication.service.ts)
       ↓ gRPC
API Gateway (resolver)
       ↓ GraphQL
GraphQL Schema (schema.gql)
       ↓ graphql-codegen
Client Types (graphql.ts)
       ↓
Astro Page (index.astro)
```

---

## Authentication Flow

```typescript
// All protected endpoints use GqlAuthGuard
@UseGuards(GqlAuthGuard)
async createPublication(
  @Args('createPublicationData') input: CreatePublicationInput,
  @GqlUser() user: { token: string; account: string },
) {
  const { account } = user;
  // Token passed to EdgeDB with globals
  return await getPublicationById(
    this.$edgedb.client.withGlobals({
      'ext::auth::client_token': auth?.token,
    }),
    request,
  );
}

// Client sends token in Authorization header
context: {
  headers: { Authorization: `Bearer ${token}` }
}
```