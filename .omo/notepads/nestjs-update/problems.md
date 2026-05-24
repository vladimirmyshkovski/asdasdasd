# Unresolved Problems

## 2026-05-21

### Blocker: pnpm-lock.yaml not updated

**Description**: pnpm install failed to update pnpm-lock.yaml due to root-owned files in node_modules

**Root Cause**: Files in node_modules/.pnpm were created by sudo/root at some point and are owned by root. When pnpm tries to clean up old packages, it gets EACCES errors and cannot complete the lockfile update.

**Impact**: 
- package.json files updated to ^11 ✓
- pnpm-lock.yaml still shows old ^10 versions ✗
- Build verification skipped (node_modules in bad state)

**Manual Fix Required**:
```bash
sudo chown -R $(whoami):$(whoami) node_modules
cd /home/vladimirmyshkovski/Programs/TypeScript/asdasdasd
pnpm install
git add pnpm-lock.yaml
git commit -m "chore(deps): update pnpm-lock for nestjs v11"
git push origin 11_12_25_ivan
```

**Alternative (if sudo not available)**:
```bash
rm -rf node_modules
pnpm install
git add pnpm-lock.yaml
git commit -m "chore(deps): update pnpm-lock for nestjs v11"
```
