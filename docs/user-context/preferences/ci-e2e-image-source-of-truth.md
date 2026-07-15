---
type: preference
topic: ci-e2e-image-source-of-truth
discovered_at: 2026-07-14
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: [ci-cd, e2e, agent-workflow]
---

**Source of truth for e2e tests = `pnpm test:e2e:local` (builds image from current source).**
CI e2e is informative but NOT authoritative when `ghcr.io/.../latest` image
lags behind source (see `docs/KNOWN_ISSUES.md` issue #1).

## Diagnostic procedure when CI e2e fails but local e2e passes

1. **DON'T** modify tests / code to "fix" CI failure — investigate first
2. Check if `latest` image in ghcr.io contains the new code:
   ```bash
   docker run --rm ghcr.io/vladimirmyshkovski/api-gateway:latest \
     grep "<new_code_or_endpoint>" /usr/src/app/dist/
   ```
3. If image is **outdated** (no new code) → image needs rebuild, **not** a code fix
4. If image **is current** → genuine bug, fix normally

## Anti-patterns (DON'T do these)

- ❌ Adding `jest.retryTimes()` to mask CI flakes
- ❌ `it.skip` for tests that "fail in CI only"
- ❌ Marking failures as "pre-existing" in commit message without root cause
- ❌ Modifying `forbidNonWhitelisted: false` to bypass DTO validation
- ❌ Adding CI workflow changes (push.yml is placeholder) without coordination

## Why this preference exists

LLMs systematically assume "local = CI" without verifying. The CI workflow
`e2e.yml` pulls `ghcr.io/...:latest` which is **not auto-updated** (push.yml is
placeholder). Multiple sessions lost hours debugging "pre-existing failures" that
were actually outdated-image artifacts. 100M+ tokens wasted on this confusion.
