# Task #27: Наладить CI/CD для развёртывания после обновления кода в dev и prod средах

**Status**: In Progress
**Branch**: `feature/27-cicd`

---

## Description

Настроить полноценный CI/CD pipeline для автоматического развёртывания после обновления кода. Pipeline должен включать: commitlint, Quality Gate (lint, build, test), Docker build & push, deploy в dev/staging/prod через kubernetes, E2E тесты, и release management. 6 сервисов: api-gateway, auth-service, cms-service, telegram-service, app, site.

## Architecture

### 3 Environments
| Environment | Branch | Registry | Purpose |
|-------------|--------|----------|---------|
| `dev` | `develop` (latest) | `registry.dev.kvads.com` | Active development, E2E on merge |
| `preprod` | `master` (stable) | `registry.preprod.kvads.com` | Pre-release validation |
| `prod` | `master` (tagged) | `registry.kvads.com` | Production release |

### 6 Services
| Service | Type | Dockerfile | Port |
|---------|------|------------|------|
| `@kvads/api-gateway` | NestJS REST/GraphQL | `apps/backend/api-gateway/Dockerfile` | 4000 |
| `@kvads/auth-service` | NestJS gRPC | `apps/backend/auth-service/Dockerfile` | 50051 |
| `@kvads/cms-service` | NestJS gRPC | `apps/backend/cms-service/Dockerfile` | 50051 |
| `@kvads/telegram-service` | NestJS gRPC | `apps/backend/telegram-service/Dockerfile` | 50051 |
| `@kvads/app` | Astro | `apps/frontend/app/Dockerfile` | 3000 |
| `@kvads/site` | Astro | `apps/frontend/site/Dockerfile` | 4321 |

### CI/CD Scripts (build:sequential gap)
**CRITICAL**: `build:sequential` currently MISSING these services:
```
@kvads/api-gateway       ❌ NOT in build:sequential
@kvads/billing-service   ❌ NOT in build:sequential
@kvads/payment-service   ❌ NOT in build:sequential
@kvads/frontend/app      ❌ NOT in build:sequential
@kvads/frontend/publications  ❌ NOT in build:sequential
@kvads/frontend/site     ❌ NOT in build:sequential
```

Current script:
```json
"build:sequential": "pnpm --filter @kvads/proto build && pnpm --filter @kvads/content-parser build && pnpm --filter \"@kvads/logger-module\" --filter \"@kvads/common-module\" --filter \"@kvads/gel-module\" --filter \"@kvads/minio-client-module\" --filter \"@kvads/tgstat-module\" --filter \"@kvads/yandex-kassa-module\" --filter \"server\" build && pnpm --filter \"@kvads/auth-service\" --filter \"@kvads/cms-service\" --filter \"@kvads/telegram-service\" build"
```

## Pipeline Workflows

### 1. quality-gate.yml (Commit Hook + PR Check)
**Trigger**: On push to `develop`/`master` + PR
**Runs**: Before Docker build, fails fast

```yaml
Jobs:
  └── quality-gate
      ├── commitlint          # Validate conventional commits
      ├── lint (parallel)     # ESLint + Prettier
      │   └── ⚠️ KNOWN FAIL: auth-service has 8 prettier errors (pre-existing)
      ├── typecheck           # tsc --noEmit
      ├── build:sequential    # Full build (proto → libs → services)
      └── test (unit)        # Jest unit tests
```

### 2. docker-publish.yml (Image Build)
**Trigger**: On merge to `develop`/`master` after quality-gate passes
**Registry**: Multi-registry (dev/preprod/prod)

```yaml
Jobs:
  └── publish
      ├── api-gateway   → {registry}/{env}/api-gateway:{sha}
      ├── auth-service  → {registry}/{env}/auth-service:{sha}
      ├── cms-service   → {registry}/{env}/cms-service:{sha}
      ├── tg-service    → {registry}/{env}/telegram-service:{sha}
      ├── app           → {registry}/{env}/app:{sha}
      └── site          → {registry}/{env}/site:{sha}
```

### 3. deploy.yml (Kubernetes Deploy)
**Trigger**: On docker-publish success
**Environments**: dev → preprod → prod (sequential promotion)

```yaml
Jobs:
  └── deploy
      ├── deploy-dev
      │   └── helm upgrade --namespace dev
      ├── deploy-preprod    # Requires manual approval
      │   └── helm upgrade --namespace preprod
      └── deploy-prod       # Requires manual approval + semantic tag
          └── helm upgrade --namespace prod
```

### 4. e2e.yml (Playwright Tests)
**Trigger**: On deploy-dev success
**Environment**: `dev`

```yaml
Jobs:
  └── e2e
      ├── auth-e2e        # auth-service tests (19/19 passing)
      ├── cms-e2e         # cms-service tests
      ├── telegram-e2e     # telegram-service tests
      └── app-e2e         # frontend app tests
```

### 5. release.yml (Semantic Release)
**Trigger**: On push with semantic tag (`v*.*.*`)
**Artifacts**: GitHub Release + Docker tags

```yaml
Jobs:
  └── release
      ├── validate-tag     # Verify semantic version
      ├── create-release   # GitHub Release with changelog
      └── tag-images       # docker tag sha → {version}
```

## Branch Strategy

```
develop (default)
├── PR: feature/* → develop
│   └── quality-gate (lint, typecheck, build, test)
├── Merge to develop
│   └── docker-publish (dev registry)
│       └── deploy-dev
│           └── e2e (dev)
│
master (stable)
├── PR: develop → master (release candidate)
│   └── quality-gate
├── Merge to master
│   ├── docker-publish (preprod registry)
│   │   └── deploy-preprod (manual approval)
│   └── docker-publish (prod registry)
│       └── deploy-prod (manual approval + semantic tag)
│
Tags: v*.*.*
├── trigger release.yml
└── promote prod images
```

## Quality Gate Exemptions (Pre-existing Issues)

| Issue | File | Count | Fixable |
|-------|------|-------|---------|
| Prettier formatting | `apps/backend/auth-service/src/invitation/db.provider.ts` | 1 | ✅ `--fix` |
| Prettier formatting | `apps/backend/auth-service/src/invitation/invitation.service.ts` | 4 | ✅ `--fix` |
| Prettier formatting | `apps/backend/auth-service/src/role/role.service.ts` | 1 | ✅ `--fix` |
| Prettier formatting | `apps/backend/auth-service/src/team/db.provider.ts` | 2 | ✅ `--fix` |

**Note**: These 8 prettier errors are pre-existing in the baseline. CI/CD must handle this: either `--fix` in quality-gate, or `lint:strict` fail-only gate.

## Implementation Plan

### Wave 1: Infrastructure Foundation
- [ ] 1.1: Add `.github/workflows/quality-gate.yml`
- [ ] 1.2: Add `.github/workflows/docker-publish.yml`
- [ ] 1.3: Configure Docker registry credentials in GitHub Secrets

### Wave 2: Kubernetes Deploy
- [ ] 2.1: Add `.github/workflows/deploy.yml`
- [ ] 2.2: Create `k8s/dev/` helm charts
- [ ] 2.3: Create `k8s/preprod/` helm charts
- [ ] 2.4: Create `k8s/prod/` helm charts
- [ ] 2.5: Add `@kvads/api-gateway` to `build:sequential`

### Wave 3: E2E and Release
- [ ] 3.1: Add `.github/workflows/e2e.yml`
- [ ] 3.2: Add `.github/workflows/release.yml`
- [ ] 3.3: Configure commitlint with conventional-changelog

### Wave 4: Integration & Hardening
- [ ] 4.1: Add branch protection rules
- [ ] 4.2: Add manual approval gates for preprod/prod
- [ ] 4.3: Add Slack/notification on deploy

## Notes
- `pnpm install --frozen-lockfile` baseline: ✅ passes
- `pnpm run --parallel lint` baseline: ❌ fails (auth-service prettier, pre-existing)
- `pnpm build:sequential` baseline: ✅ passes
- `pnpm approve-builds` needed for native module builds (esbuild, sharp, etc.)

## References
- Kubernetes manifests: `k8s/` (when implemented per task #25)
- Docker Compose for local: task #24
- EdgeDB/Gel cloud: task #26
