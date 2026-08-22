---
type: workaround
topic: dsh-plugin-onnxruntime-cdn-block
discovered_at: 2026-08-22
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: [dsh, backend]
---

**Related:** [KNOWN_ISSUES §18](../../KNOWN_ISSUES.md)

`dsh plugin --profile web add @<pkg>` fails when an installed dependency has a
`postinstall` script that downloads native binaries (`.node` files) from a
CDN blocked by the local network. Symptoms:

```text
node_modules/onnxruntime-node postinstall:
  AggregateError [ETIMEDOUT]: 150.171.110.53:443
node_modules/onnxruntime-node postinstall:
  AggregateError [ENETUNREACH]: 2603:1061:14:134::1:443
ELIFECYCLE  Command failed with exit code 1.
dsh: pnpm failed in profile directory /home/vladimirmyshkovski/.dsh/profiles/web
```

`pnpm` will block the whole install even though the dependency is otherwise
functional. The plugin and its DSH bundle layer never get registered.

## Step-by-step (verified 2026-08-22 with `@memtensor/memos-local-plugin@2.0.16-beta.1`)

1. **Clone the plugin repo locally**, so you control the registry path:
   ```bash
   git clone --depth 1 https://github.com/<owner>/<plugin>.git /tmp/plugin-build
   cd /tmp/plugin-build/<plugin-package>
   ```
2. **Install deps with `--ignore-scripts`** to skip the blocked postinstall:
   ```bash
   npm install --ignore-scripts
   ```
3. **Build the adapter bundle** so DSH can resolve entry points that import
   compiled JS (e.g. `./dist/.../index.js`):
   ```bash
   npm run build:package      # or: npm run build
   ```
4. **Add the local checkout as a `path:` link** in the DSH profile:
   ```bash
   dsh plugin --profile web add -w .
   ```
   `package.json` of the profile now contains
   `dependencies.{<pkg>}: "link:/tmp/plugin-build/<plugin-package>"`.
   The plugin's own `dsh.bundle.patch` file is appended into
   `~/.dsh/profiles/web/cordis.patch.yml` automatically.
5. **Restart the DSH profile**:
   ```bash
   pkill dsh && sleep 2 && dsh web --profile web
   ```
6. **Verify the bundle row exists**:
   ```bash
   dsh --dump-config --profile web | grep -E '<plugin-cordis-id>'
   ```

## Why this works

- `--ignore-scripts` skips network-fetching postinstalls while keeping the
  package metadata + JS sources available.
- `npm run build:package` produces the `dist/` (or equivalent) that the
  adapter entry point expects; DSH anchors the entry by package layout, not by
  what `postinstall` would have produced.
- The native binding is the only thing missing, and that binding is **only**
  needed for embedding model load. The adapter falls back via `safeCutoff` or
  per-feature lazy-loading. The DSH view (Cordis row, plugin metadata,
  hooks) registers without native code.

## When to give up

If the plugin's boot path *requires* the native binding unconditionally
(e.g. embedding during `onModuleInit`), the Viewer / process will come up
without the binding but the embedding step inside it will throw.

**Recognising that case:** in the DSH web boot log, look for
`memos-local-memory: viewer live at <url>` (or your plugin's success line).
If it never appears, the boot silently fail-open'd and the Cordis row is
present but the runtime state is degraded.

**Cleanest rollback:** `dsh plugin --profile web remove @<pkg>` and record
the environmental block in `KNOWN_ISSUES.md`. The runtime home (e.g.
`~/.dsh/memos-plugin/`) is intentionally preserved by the plugin so memory
state survives a later reinstall.

## Anti-patterns

- **Do not** copy the `.node` binary from `/tmp/plugin-build/.../napi-v6/.../`
  into `~/.cache/node-gyp/` manually and then `pnpm rebuild` — pnpm version
  drift + node-gyp ABI mismatch makes this fragile.
- **Do not** bypass DSH by running the plugin's CLI directly — you lose the
  Cordis row and you'll have to re-mount it on every restart.
- **Do not** write `dsh.bundle` patches by hand for plugins that ship their
  own `cordis.patch.yml`; the plugin install appends that patch automatically
  once `dsh.profile.bundles` references the package.
