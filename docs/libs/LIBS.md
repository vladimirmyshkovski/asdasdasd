# Libraries

## Overview

Shared libraries in `libs/` directory provide reusable functionality across the monorepo.

## Content Parser

**Package:** `@kvads/content-parser`  
**Path:** `libs/content-parser/`

Content parsing library with Zod schemas for validation.

**Usage:** Parsing and validating content data structures

---

## GraphQL Utilities

**Package:** `@kvads/gql`  
**Path:** `libs/gql/`

GraphQL utilities including Apollo Client setup and code generation.

**Features:**
- Apollo Client configuration
- graphql-codegen templates
- Domain-organized API modules

**Usage:** Frontend apps for GraphQL API access

---

## Protocol Buffers

**Package:** `@kvads/proto`  
**Path:** `libs/proto/`

Protocol Buffer definitions and generated gRPC code.

**Proto Packages:**
- `auth.v1` - Authentication
- `cms.v1` - CMS
- `telegram.v1` - Telegram
- `payment.v1` - Payment

**Usage:** All backend services for gRPC communication

**Generated Code:**
- ts-proto for TypeScript
- @edgedb/generate for EdgeDB
