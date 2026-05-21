# Issues Encountered

## 2026-05-21

### Issue 1: node_modules Permission Errors
**Description**: EACCES errors when pnpm tries to clean up v8-compile-cache directories
**Impact**: pnpm install cannot complete, pnpm-lock.yaml not updated
**Solution**: Need `rm -rf node_modules/.cache` or full node_modules cleanup before install

### Issue 2: @nestjs/config No v10/v11
**Description**: @nestjs/config package only goes up to 4.x, not 10 or 11
**Impact**: Excluded from update commands
**Note**: This is expected - NestJS config is at 4.x while core is at 11.x

### Issue 3: Partial node_modules State
**Description**: Some services have corrupted node_modules from multiple update attempts
**Impact**: Build verification skipped
**Workaround**: Need fresh pnpm install
