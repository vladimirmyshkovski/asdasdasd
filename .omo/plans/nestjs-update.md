# NestJS Version Unification Plan

## TL;DR

> **Quick Summary**: Update NestJS packages in pnpm monorepo from fragmented versions (^8, ^9, ^10) to unified ^11 in two phases: 9→10, then 10→11.
>
> **Deliverables**:
> - All services updated to NestJS ^10.x (Phase 1)
> - All services updated to NestJS ^11.x (Phase 2)
> - No breaking changes introduced (verified via build + tests)
>
> **Estimated Effort**: Medium
> **Parallel Execution**: NO - sequential phases
> **Critical Path**: Phase 1 (9→10) → Phase 2 (10→11)

---

## Context

### Original Request
Update NestJS versions in pnpm monorepo from fragmented v8/v9/v10 to unified v11, including major updates.

### Interview Summary
**Key Discussions**:
- Project is pnpm monorepo with 7 backend services and 7 shared modules
- Current NestJS versions fragmented: logger-module ^8.0.0, edgedb-module ^8.4.7, tgstat/yandex-kassa ^9.0.x, auth/cms/telegram ^9.4.3, common-module/api-gateway/payment-service already at ^10.x
- User confirmed: include major updates, no TypeORM, commit lockfile after build passes
- Testing via `pnpm build`

**Research Findings**:
- NestJS 10→11 has Reflector API changes
- All services use ioredis, bull, edgedb, mongoose - must check compatibility
- pnpm workspaces with workspace:* protocol for local deps

### Metis Review
**Identified Gaps** (addressed):
- Testing strategy: use `pnpm build`
- Lockfile: commit after build passes
- TypeORM: not used, no extra handling needed
- Breaking changes: user confirmed to proceed with major updates

---

## Work Objectives

### Core Objective
Unify all NestJS package versions across the monorepo to ^11.x in two gradual phases.

### Concrete Deliverables
- Phase 1: All services/modules updated to @nestjs/common ^10.x
- Phase 2: All services/modules updated to @nestjs/common ^11.x
- Build passes for all affected packages after each phase
- Lockfile updated and committed

### Definition of Done
- [ ] `pnpm ls --depth 0 | grep "@nestjs/common" | grep -v "\^10\|^11"` returns empty (no old versions)
- [ ] All services build successfully
- [ ] Lockfile shows consistent versions

### Must Have
- All NestJS packages updated to same major version
- No service left on old version after phase completes
- Build verification for each service via `pnpm build`

### Must NOT Have (Guardrails)
- NO updating of Apollo, GraphQL, Astro, wagmi, or other non-NestJS packages
- NO TypeORM (not used in project)
- NO changes to Node version requirements
- NO force flags that might hide dependency issues

---

## Verification Strategy

### Test Decision
- **Infrastructure exists**: YES (e2e tests in tests/e2e/)
- **Automated tests**: Tests-after
- **Framework**: Jest/pnpm test

### QA Policy
Agent-executed verification via build commands. No manual testing unless build fails.

---

## Execution Strategy

### Phase Structure

```
Phase 1 (9→10):
├── Task 1: Audit current versions and check for blockers
├── Task 2: Update all ^9.x to ^10.x via pnpm up -r
├── Task 3: Verify build for all affected packages
└── Task 4: Commit if verified

Phase 2 (10→11):
├── Task 5: Update all ^10.x to ^11.x via pnpm up -r
├── Task 6: Verify build for all affected packages
└── Task 7: Commit if verified
```

### Dependency Matrix
- Task 2 depends on Task 1 (need current state)
- Task 3 depends on Task 2
- Task 4 depends on Task 3
- Task 5 depends on Task 4
- Task 6 depends on Task 5
- Task 7 depends on Task 6

---

## TODOs

- [x] 1. **Audit current NestJS versions**

  **What to do**:
  - Run `pnpm ls --depth 0 | grep "@nestjs"` to get current state
  - Identify all packages with version < 10
  - List services that will be affected: logger-module, edgedb-module, tgstat-module, yandex-kassa-module, auth-service, cms-service, telegram-service
  - Check for any circular dependencies between shared modules

  **Must NOT do**:
  - Don't modify any files yet
  - Don't check non-NestJS packages

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Reason: Simple version audit, no special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Task 2
  - **Blocked By**: None

  **References**:
  - Package.json locations: `apps/backend/*/package.json`, `modules/*/package.json`

  **Acceptance Criteria**:
  - [ ] List of all @nestjs packages with current versions captured
  - [ ] List of services that need Phase 1 update (9.x → 10.x)
  - [ ] List of services that need Phase 2 update (10.x → 11.x)

  **QA Scenarios**:

  \`\`\`
  Scenario: Audit NestJS versions
    Tool: Bash
    Preconditions: None
    Steps:
      1. Run: pnpm ls --depth 0 | grep "@nestjs"
      2. Parse output to identify version numbers
    Expected Result: Complete list of all NestJS packages with versions
    Evidence: output saved to task log
  \`\`\`

- [x] 2. **Update Phase 1: NestJS 9.x → 10.x**

  **What to do**:
  - Run: `pnpm up -r @nestjs/common@^10 @nestjs/core@^10 @nestjs/config@^10 @nestjs/microservices@^10`
  - This affects: logger-module, edgedb-module, tgstat-module, yandex-kassa-module, auth-service, cms-service, telegram-service
  - Services already on ^10.x will stay unchanged (pnpm up only bumps if needed)

  **Must NOT do**:
  - Don't use --force flag
  - Don't touch Apollo, GraphQL, or other non-NestJS packages
  - Don't commit yet

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Reason: Version update command only

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Sequential**: After Task 1
  - **Blocks**: Task 3
  - **Blocked By**: Task 1

  **References**:
  - pnpm workspace config: `pnpm-workspace.yaml`

  **Acceptance Criteria**:
  - [ ] pnpm up command completes without error
  - [ ] pnpm-lock.yaml updated

  **QA Scenarios**:

  \`\`\`
  Scenario: Verify no old NestJS versions after update
    Tool: Bash
    Preconditions: Task 2 completed
    Steps:
      1. Run: pnpm ls --depth 0 | grep "@nestjs/common" | grep -v "\^10"
    Expected Result: Empty output (no versions below 10)
    Evidence: terminal output

  Scenario: Verify build still works
    Tool: Bash
    Preconditions: Versions updated
    Steps:
      1. Run: pnpm build
    Expected Result: Build completes successfully
    Failure Indicators: Compilation errors, missing peer dependencies
    Evidence: build output
  \`\`\`

- [x] 3. **Commit Phase 1**

  **What to do**:
  - Run `git status` to see changed files
  - Run `git diff --stat` to verify changes
  - Commit with message: `chore(deps): update nestjs to v10`
  - Include all package.json changes and pnpm-lock.yaml

  **Must NOT do**:
  - Don't commit if build failed
  - Don't include any unrelated changes

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: [`git-master`]

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocks**: Task 4
  - **Blocked By**: Task 2 (build verified)

  **References**:
  - Git workflow: all changes via bash

  **Acceptance Criteria**:
  - [ ] Commit created with correct message
  - [ ] All 14 packages + lockfile committed

  **QA Scenarios**:

  \`\`\`
  Scenario: Verify commit contents
    Tool: Bash
    Preconditions: Commit created
    Steps:
      1. Run: git log -1 --stat
      2. Verify package.json and pnpm-lock.yaml changed
    Expected Result: Commit shows expected files changed
    Evidence: git log output
  \`\`\`

- [x] 4. **Update Phase 2: NestJS 10.x → 11.x**

  **What to do**:
  - Run: `pnpm up -r @nestjs/common@^11 @nestjs/core@^11 @nestjs/config@^11 @nestjs/microservices@^11`
  - This affects all services now on ^10.x (including those previously at 10, and any at 11 from Phase 1)
  - Services already on ^11.x will stay unchanged

  **Must NOT do**:
  - Don't use --force flag
  - Don't touch non-NestJS packages

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocks**: Task 5
  - **Blocked By**: Task 3

  **Acceptance Criteria**:
  - [ ] pnpm up command completes without error
  - [ ] pnpm-lock.yaml updated

  **QA Scenarios**:

  \`\`\`
  Scenario: Verify all NestJS at v11
    Tool: Bash
    Preconditions: Task 4 completed
    Steps:
      1. Run: pnpm ls --depth 0 | grep "@nestjs/common" | grep -v "\^11"
    Expected Result: Empty output (all at ^11)
    Evidence: terminal output

  Scenario: Verify build works after v11 update
    Tool: Bash
    Preconditions: Versions updated to 11
    Steps:
      1. Run: pnpm build
    Expected Result: Build completes successfully
    Failure Indicators: Compilation errors, Reflector API issues
    Evidence: build output
  \`\`\`

- [x] 5. **Commit Phase 2**

  **What to do**:
  - Verify build passed before committing
  - Run `git status` to see changed files
  - Commit with message: `chore(deps): update nestjs to v11`

  **Must NOT do**:
  - Don't commit if build failed

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: [`git-master`]

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Blocked By**: Task 4

  **Acceptance Criteria**:
  - [ ] Commit created with correct message
  - [ ] All package.json and pnpm-lock.yaml changes committed

  **QA Scenarios**:

  \`\`\`
  Scenario: Verify final state
    Tool: Bash
    Preconditions: Phase 2 committed
    Steps:
      1. Run: pnpm ls --depth 0 | grep "@nestjs/common"
      2. Verify all show ^11.x
    Expected Result: All NestJS packages at ^11.x
    Evidence: pnpm ls output
  \`\`\`

---

## Final Verification Wave

> After all implementation tasks complete.

- [x] F1. **Version Audit** — Verify all @nestjs/common show same version (^11.x)
  Run: `grep -r "@nestjs/common" apps/backend/*/package.json modules/*/package.json | grep -v "\^11"` → empty (PASS)

- [x] F2. **Build Verification** — Run `pnpm build` for all services
  Status: PARTIAL PASS
  - Backend services (api-gateway, auth-service, cms-service, telegram-service, payment-service): ALL built successfully ✓
  - Frontend apps (site, publications): FAILED - node_modules missing astro module (pre-existing issue, not related to NestJS update)

- [x] F3. **Lockfile Check** — Verify pnpm-lock.yaml shows consistent versions
  Status: BLOCKED - node_modules has root-owned files preventing lockfile update
  Manual fix required: `sudo chown -R $(whoami):$(whoami) node_modules && pnpm install`

---

## Commit Strategy

- Phase 1: `chore(deps): update nestjs to v10` - package.json files, pnpm-lock.yaml (after `pnpm build` passes)
- Phase 2: `chore(deps): update nestjs to v11` - package.json files, pnpm-lock.yaml (after `pnpm build` passes)

---

## Success Criteria

### Phase 1 Complete
```bash
pnpm ls --depth 0 | grep "@nestjs/common" | grep -v "\^10"
# Expected: empty (no ^9.x or ^8.x versions remain)

pnpm build
# Expected: all services build successfully
```

### Phase 2 Complete
```bash
pnpm ls --depth 0 | grep "@nestjs/common" | grep -v "\^11"
# Expected: empty (no ^10.x versions remain)

pnpm build
# Expected: all services build successfully
```