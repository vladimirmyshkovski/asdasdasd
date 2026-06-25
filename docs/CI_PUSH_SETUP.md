# CI Push Setup

> PAT setup, tag policy, and workflow dispatch for pre-built Docker images
> on ghcr.io. One-time read for anyone setting up CI push access.

---

## 1. One-time PAT Setup

GitHub Actions uses `GITHUB_TOKEN` inside workflows. For manual image pushes
from your laptop, you need a Personal Access Token.

**Create the token:**

1. Go to `https://github.com/settings/tokens/new`
2. Select scopes: `write:packages`, `read:packages`, `delete:packages`
3. Set expiration to **90 days**
4. Click Generate token, copy the value (starts with `ghp_`)

**Save to your shell profile:**

```bash
# ~/.bashrc or ~/.zshrc
export GHCR_PAT=ghp_xxxxxxxxxxxxxxxxxxxx
```

Source the file or restart your shell.

**Verify the token:**

```bash
echo $GHCR_PAT | docker login ghcr.io -u $USER --password-stdin
# Expected: "Login Succeeded"
```

**Set a calendar reminder:** Create an event 7 days before the 90-day
expiration at `https://github.com/settings/tokens` to regenerate.

**Why PAT and not GITHUB_TOKEN?** `GITHUB_TOKEN` is auto-generated per
workflow run and scoped to that run. It cannot be used for command-line
`docker login`. PAT is the only option for laptop auth.

---

## 2. Tag Conventions

| Tag | When | Build command |
|-----|------|---------------|
| `latest` | After merge to `develop` | `./infra/scripts/build-all.sh latest` |
| `stable` | After merge to `master` | `./infra/scripts/build-all.sh stable` |
| `v*.*.*` | At release (SemVer) | `git tag v1.2.3 && git push --tags && ./infra/scripts/build-all.sh v1.2.3` |

All images are pushed to `ghcr.io/vladimirmyshkovski/`. The `build-all.sh`
script builds and pushes every image in one run:

- `kvads-local-base` (base image with system deps)
- `api-gateway`
- `auth-service`
- `cms-service`
- `telegram-service`
- `app`
- `site`
- `init-edgedb`

---

## 3. When to Push

Push images **before** dispatching the E2E workflow. The registry is the
source of truth for CI pulls.

| Event | Tag | Action |
|-------|-----|--------|
| PR merged to `develop` | `latest` | `./infra/scripts/build-all.sh latest` |
| PR merged to `master` | `stable` | `./infra/scripts/build-all.sh stable` |
| Before a release | `v*.*.*` | Tag commit, then `build-all.sh v1.2.3` |

The first push after setting up PAT takes ~30 min (cold cache).
Subsequent pushes take ~5 min.

---

## 4. How to Dispatch Workflow

**GitHub UI:**

1. Open the repository on GitHub
2. Go to **Actions** tab
3. Select **E2E Tests** from the left sidebar
4. Click **Run workflow**
5. Enter the tag (default: `latest`)
6. Click **Run workflow**

**CLI:**

```bash
gh workflow run e2e.yml -f tag=latest
```

The `e2e.yml` workflow has dual triggers: `workflow_call` (called by
`dev.yml`) and `workflow_dispatch` (manual). Manual dispatch lets you
test against any image tag before merging.

---

## 5. Troubleshooting

### "denied: requested access to the resource is denied"

PAT is missing `write:packages`. Regenerate at
`https://github.com/settings/tokens` with all three scopes, then update
your shell profile.

### Image not found in CI

You pushed after dispatching the workflow, or the tag spelling is wrong.
Push first, then dispatch:

```bash
./infra/scripts/build-all.sh latest
gh workflow run e2e.yml -f tag=latest
```

### "No such image" / "manifest unknown"

You forgot to push after a code change. Run `build-all.sh` with the
correct tag before dispatching.

### Token expired / "unauthorized: authentication required"

Docker login fails. Generate a new token at
`https://github.com/settings/tokens` (same scopes) and update
`GHCR_PAT` in your shell profile. Set a 90-day calendar reminder to
avoid surprises.

### Cleanup

List images in the registry:

```bash
gh api /user/packages?package_type=container
```

Delete old versions via the GitHub UI (Packages > container tab) or API.
Keep only `latest`, `stable`, and the current SemVer tag to save storage
and avoid confusion.
