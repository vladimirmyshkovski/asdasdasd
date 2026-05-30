# CMS Service

## Description

NestJS gRPC микросервис для управления контентом и публикациями в Telegram-платформе. Использует **Gel** как БД и **gRPC** для коммуникации с другими сервисами.

## Technology Stack
- **Framework**: NestJS
- **Database**: Gel
- **Transport**: gRPC (localhost:4002)
- **Queue**: Bull (Redis)
- **Scheduler**: NestJS ScheduleModule
- **Proto**: `@kvads/proto` (cms package)

## Modules

### Content Module (`src/content/`)
Управление версионированным контентом (JSON с MessageContent записями)

### Plan Module (`src/plan/`)
Группировка публикаций по каналам с временными рамками

### Publication Module (`src/publication/`)
Публикация контента в Telegram каналы, scheduled posting. Включает Builder pattern.

### Order Module (`src/order/`)
Управление платными действиями (joins, views, emojis) с интеграцией платежей

## Database Schema

### Base Types
- Currency, Amount, Verified, Enabled, SoftDeleteble, Timestamp, Event, Creator, Owner

### Domain Models
- Content, MessageContent, Plan, Publication
- PublicationActionOrder, PublicationActionOrderExecution
- PublicationEmoji, PublicationJoinsOrder, PublicationViewsOrder
- PublicationJob, Tag, Language

## API Endpoints (gRPC)

### ContentService
- createContent, getContentById, updateContentById, deleteContentById, restoreContentById

### PlanService
- getPlansByChannelId, createPlan, getPlanById, updatePlanById, deletePlanById, restorePlanById

### PublicationService
- createPublication, getPublicationById, publishPublicationById, unpublishPublicationById, updatePublicatedPostByPublicationId

### PublicationActionOrderService
- createPublicationJoinsOrder/ViewsOrder/EmojisOrder + executions

## External Integrations (gRPC)
- Telegram (localhost:4003) - публикация в каналы
- Payment (localhost:4004) - balance checks

## Build & Run

- **Build**: `nest build --config tsconfig.build.json`
- **Output**: `dist/main.js` (flat)
- **Start**: `node dist/main`
- **gRPC Port**: 4002

## Architecture Patterns
1. Builder Pattern (publication.builder/)
2. Provider Pattern (Database abstraction)
3. Queue-based async (Bull/Redis)
4. Scheduler (periodic reaction checks)
5. Soft Delete (isDeleted/deletedAt)
