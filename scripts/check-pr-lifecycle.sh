#!/usr/bin/env bash
# scripts/check-pr-lifecycle.sh — Local mirror of the Task Lifecycle Check job
# defined in .github/workflows/dev.yml (job id: task-lifecycle-check, name:
# "Task Lifecycle Check (§2.5)").
#
# Mirrors all 5 checks verbatim — same regexes, same exit codes, same order.
# This lets us fail in <1s locally instead of waiting 60–120s for a CI round
# trip just to discover the PR body is missing a `Closes #N`.
#
# Usage:
#   scripts/check-pr-lifecycle.sh --current           # PR for current branch
#   scripts/check-pr-lifecycle.sh --pr <N>            # explicit PR number
#   scripts/check-pr-lifecycle.sh --file <path>       # local body file (offline test)
#   scripts/check-pr-lifecycle.sh --body "<string>"   # raw body (offline test)
#   cat body.md | scripts/check-pr-lifecycle.sh --stdin
#   scripts/check-pr-lifecycle.sh --help
#
# Exit codes:
#   0 — all 5 checks pass (same as green CI job)
#   1 — at least one check failed (same as red CI job)
#   2 — misuse (bad args, gh not installed, body not resolvable)
#
# Maintenance:
#   When you change a regex in .github/workflows/dev.yml's task-lifecycle-check
#   job, mirror the change here. Keeping both in sync is the whole point.
set -euo pipefail

usage() {
  cat <<'EOF'
scripts/check-pr-lifecycle.sh — local mirror of Task Lifecycle Check (§2.5)

Usage:
  --current                Use the PR for the current branch (gh pr view)
  --pr <N>                 Use PR number N
  --file <path>            Read body from a local file (offline)
  --body "<text>"          Use raw text (offline)
  --stdin                  Read body from stdin (offline)
  --show-body              Print the resolved body to stdout (debug)
  --help                   Show this help and exit

Exit codes:
  0  all 5 checks pass (green CI)
  1  at least one check failed (red CI)
  2  misuse (bad args, gh missing, body not resolvable)
EOF
}

PR=""
MODE=""
BODY_ARG=""
SHOW_BODY=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --current)    MODE="current"; shift ;;
    --pr)         MODE="pr"; PR="${2:-}"; [[ -z "$PR" ]] && { echo "ERROR: --pr needs a number" >&2; exit 2; }; shift 2 ;;
    --file)       MODE="file"; BODY_ARG="${2:-}"; [[ -z "$BODY_ARG" ]] && { echo "ERROR: --file needs a path" >&2; exit 2; }; shift 2 ;;
    --body)       MODE="body"; BODY_ARG="${2:-}"; shift 2 ;;
    --stdin)      MODE="stdin"; shift ;;
    --show-body)  SHOW_BODY=1; shift ;;
    --help|-h)    usage; exit 0 ;;
    *) echo "ERROR: unknown argument: $1" >&2; usage >&2; exit 2 ;;
  esac
done

if [[ -z "$MODE" ]]; then
  usage >&2
  exit 2
fi

# ── Resolve body ─────────────────────────────────────────────────────────────
resolve_body() {
  local body=""
  case "$MODE" in
    current)
      command -v gh >/dev/null 2>&1 || { echo "ERROR: gh CLI not found in PATH" >&2; exit 2; }
      local branch head
      branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
      [[ -n "$branch" ]] || { echo "ERROR: not inside a git repo" >&2; exit 2; }
      head="$(gh pr view "$branch" --json number,body --jq '.number // empty' 2>/dev/null || true)"
      [[ -n "$head" ]] || { echo "ERROR: no open PR for branch '${branch}'" >&2; exit 2; }
      PR="$head"
      body="$(gh pr view "$PR" --json body --jq '.body // ""')"
      ;;
    pr)
      command -v gh >/dev/null 2>&1 || { echo "ERROR: gh CLI not found in PATH" >&2; exit 2; }
      body="$(gh pr view "$PR" --json body --jq '.body // ""')"
      ;;
    file)
      [[ -f "$BODY_ARG" ]] || { echo "ERROR: file not found: $BODY_ARG" >&2; exit 2; }
      body="$(cat "$BODY_ARG")"
      ;;
    body)  body="$BODY_ARG" ;;
    stdin) body="$(cat)" ;;
  esac
  printf '%s' "$body"
}

BODY="$(resolve_body)"

if [[ -n "$SHOW_BODY" ]]; then
  printf '%s\n' "$BODY"
  echo "────────────────────────────────────────"
fi

# ── Mirror of the 5 checks in dev.yml ────────────────────────────────────────
# When a check fails: print ❌, then either the matched line or a short body
# excerpt, then exit 1. Workflow exits at the first failure too.

# 1) §2.5 Step 1 — PR body not empty
if [[ -z "$BODY" ]]; then
  echo "❌ §2.5 Step 1 — PR body is empty. §2.5 Step 1 requires a meaningful description."
  exit 1
fi
echo "✅ §2.5 Step 1 — PR body is not empty"

# 2) §2.5 Step 1 — Task reference
if printf '%s\n' "$BODY" | grep -Eq '(Closes #[0-9]+|TASKS/[A-Za-z0-9_-]+\.md)'; then
  MATCH="$(printf '%s\n' "$BODY" | grep -Eo '(Closes #[0-9]+|TASKS/[A-Za-z0-9_-]+\.md)' | head -1)"
  echo "✅ §2.5 Step 1 — Task reference: '${MATCH}'"
else
  echo "❌ §2.5 Step 1 — Task reference. Add 'Closes #N' or link a TASKS/*.md file."
  echo "   body excerpt:"
  printf '%s\n' "$BODY" | sed 's/^/     | /' | head -5
  exit 1
fi

# 3) §2.5 Steps 2-6 — no `[ ]` followed by Step N
for STEP in "Step 1" "Step 2" "Step 3" "Step 4" "Step 5" "Step 6"; do
  if printf '%s\n' "$BODY" | grep -q "\[ \].*${STEP}"; then
    echo "❌ §2.5 ${STEP} — found unchecked checkbox. All §2.5 steps must be checked."
    printf '%s\n' "$BODY" | grep "\[ \].*${STEP}" | sed 's/^/     | /'
    exit 1
  fi
done
echo "✅ §2.5 Steps 2-6 — no unchecked lifecycle checkboxes"

# 4) §8 Done Criteria — no `[ ]` anywhere
if printf '%s\n' "$BODY" | grep -q '\[ \]'; then
  COUNT="$(printf '%s\n' "$BODY" | grep -c '\[ \]')"
  echo "❌ §8 Done Criteria — ${COUNT} unchecked checkbox(es). All §8 must be checked."
  printf '%s\n' "$BODY" | grep '\[ \]' | sed 's/^/     | /'
  exit 1
fi
echo "✅ §8 Done Criteria — no unchecked checkboxes"

# 5) §8 Chat-confirm rule
if printf '%s\n' "$BODY" | grep -qi 'chat-confirm\|✅ Chat-Confirm\|chat confirm'; then
  echo "✅ §8 Chat-confirm — evidence present"
else
  echo "❌ §8 Chat-confirm — no evidence. §8 requires human chat-confirm before merge."
  echo "   Add a line containing: chat-confirm: ✅ …"
  exit 1
fi

echo
echo "🎉 all 5 checks passed (local mirror of Task Lifecycle Check §2.5)"
