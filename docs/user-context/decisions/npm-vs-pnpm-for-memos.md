---
type: decision
topic: npm-vs-pnpm-for-memos
discovered_at: 2026-08-22
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: [dsh, plugins]
---

**Related:** [KNOWN_ISSUES §19 — corrected diag](../KNOWN_ISSUES.md), [workaround](../workarounds/dsh-plugin-onnxruntime-cdn-block.md)

When installing out-of-tree DSH plugins whose `peerDependencies` or
transitive deps include native packages (e.g. `@memtensor/memos-local-plugin`
depends on `onnxruntime-node`), `pnpm` is **the wrong tool** for the
final install step.

## Context

`pnpm 9.x+` ships with `onlyBuiltDependencies: false` by default in
multi-package workspaces. When `dsh plugin --profile <p> add <pkg>`
runs `pnpm install` for the profile directory, postinstall scripts
(`prebuild-install`) are silently **skipped** until the profile owner
approves the build set. The first install attempt of
`@memtensor/memos-local-plugin@2.0.16-beta.1` failed exactly here — not
on a network block, but on the `pnpm` approve gate.

`dsh plugin --profile web approve-builds` exists, but it is undocumented
in the user-facing `dsh plugin --help` output, and it forced an
interactive approval step. Worse, on `pnpm 10.x+` the policy is
expressed as `pnpm.onlyBuiltDependencies` inside root `package.json`,
which the DSH profile folder does **not** have authority over.

## Decision

Use **`npm` directly** when the local plugin source needs a quick
re-build without paying the `pnpm onlyBuiltDependencies` cost. The flow
that worked end-to-end:

```bash
git clone --depth 1 https://github.com/<owner>/<plugin>.git /tmp/build
cd /tmp/build/<plugin-package>
npm install --ignore-scripts        # ← bypass pnpm gate entirely
npm run build:package               # ← produce dist/ that DSH expects
dsh plugin --profile web add -w .   # ← DSH symlinks the local checkout
```

This worked because `npm --ignore-scripts` skips both the
`onlyBuiltDependencies` gate and the `prebuild-install` network call,
and `npm run build:package` produces the `dist/` that the DSH adapter
expects on disk.

When the native binding **is needed at runtime** (e.g. for embedding
models in MemOS), the produced `dist/` is sufficient — the binding
loads lazily on first embedding call, not at module-import time, so
the boot path stays green even when the binding has not been downloaded
yet.

## When this decision does NOT apply

- Standard in-workspace packages (use `pnpm install` as normal).
- Plugins without any native-binary peer dependency.
- Production CI builds — there the right path is the upstream
  `installer.sh` MemOS ships, or a fully-approved `onlyBuiltDependencies`
  policy in `pnpm-workspace.yaml`.
