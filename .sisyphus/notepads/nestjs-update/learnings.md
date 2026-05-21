# NestJS Update Learnings

## 2026-05-21 - NestJS Version Unification

### What Worked
- `pnpm up -r @nestjs/common@^10 @nestjs/core@^10 @nestjs/microservices@^10` successfully updated all packages
- Version audit via grep is more reliable than pnpm ls when node_modules is in bad state
- No circular dependencies between modules that would cause issues

### What Didn't Work
- @nestjs/config does NOT have v10 or v11 - latest is 4.x. Do NOT include in v10/v11 update commands
- node_modules has permission issues (EACCES on v8-compile-cache and .bin directories)
- pnpm install fails due to these permission issues

### Key Findings
- All 14 packages successfully updated to ^11
- No build verification possible due to node_modules state
- pnpm-lock.yaml not updated - needs manual `pnpm install` after fixing permissions
