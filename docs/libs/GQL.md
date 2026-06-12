# GraphQL Library (@kvads/gql)

## Description

Typed GraphQL client library wrapping **Apollo Client**. Provides domain-organized API modules for взаимодействие с backend GraphQL API gateway.

## Technology Stack
- **Client**: Apollo Client
- **Code Generation**: graphql-codegen
- **Schema**: from `apps/backend/api-gateway/src/schema.gql`

## Architecture

### Client Setup (`src/api/client.ts`)
```ts
// Apollo Client singleton with InMemoryCache
// GRAPHQL_API_URL env var (default: http://localhost:4000/graphql)
```

### API Structure (`src/api/`)
```
├── cms/          # Content, Plan, Publication, Order management
├── telegram/     # App, Channel operations
├── payment/     # Currency, Invoice
└── media/        # Presigned S3 URLs (get/put)
```

Each API module class (e.g., `ContentGraphApiClient`) accepts `token` in constructor and passes as `Authorization: Bearer {token}` header.

## Code Generation

### Config (`codegen.ts`)
- Schema: `apps/backend/api-gateway/src/schema.gql`
- Documents: `src/api/**/*.{ts,tsx}`
- Outputs: `src/__generated__/`
- Plugins: client preset, HOC, hooks

### Generate Command
```bash
yarn generate  # runs graphql-codegen
```

## Generated Files

| File | Purpose |
|------|---------|
| `__generated__/graphql.ts` | All input/output types, operation result types (~1182 lines) |
| `__generated__/gql.ts` | Maps GraphQL query/mutation strings to DocumentNodes |
| `__generated__/fragment-masking.ts` | Fragment type utilities |

## API Modules

### CMS API (`src/api/cms/`)
- **content** - createContent mutation
- **plan** - plan queries/mutations
- **publication** - create/update/delete publications, schedule publishing
- **order** - createPublicationEmojisOrder, createPublicationViewsOrder, createPublicationJoinsOrder + executions

### Telegram API (`src/api/telegram/`)
- **app** - createTelegramApp, sendCode, verifyCode, deactivate
- **channel** - create, update, delete, get, history, reactions, messages

### Payment API (`src/api/payment/`)
- **currency** - getPaymentCurrencies
- **invoice** - createPaymentEvmInvoice, getPaymentEvmInvoiceById

### Media API (`src/api/media/`)
- presignedGetObject, presignedPutObject (S3)

## Query/Mutation Pattern

```ts
export const OPERATION_GQL = gql`mutation CreateContent(...) {...}`;

export async function create(variables, options: { token: string }) {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: OPERATION_GQL,
      variables,
      context: { headers: { Authorization: `Bearer ${token}` } }
    });
    if (data) return data.operationName;
  } catch (error) {
    console.error(error);
    throw new GraphQLError(...);
  }
}
```

## Key Patterns
1. Token-based auth (Bearer header)
2. Consistent error handling (console.error + throw GraphQLError)
3. Domain-driven organization
4. Per-domain sub-modules with mutations/queries directories
