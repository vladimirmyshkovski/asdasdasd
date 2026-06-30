#!/usr/bin/env bash
# scripts/pr.sh — Create a GitHub PR with branch + task validation.
#
# pnpm pr [--draft] [--title <t>] [--body <b> | --body-file <f>] [--base <b>] [--help]
set -euo pipefail

usage() {
  cat <<'EOF'
pnpm pr — Create a GitHub PR with branch + task validation.

Usage:
  pnpm pr [options]

Options:
  --draft                Create PR as draft.
  --title <title>        Override PR title (otherwise derived from task H1).
  --body <body>          PR body (string).
  --body-file <path>     PR body (file).
  --base <branch>        Override base branch (default: develop for feature, master for hotfix).
  --help                 Show this help and exit.

Branches:
  feature/{N}-{slug}   base=develop   requires TASKS/{N}-*.md with non-Done Status
  hotfix/*             base=master    no task check
  develop|master|main  REFUSED
EOF
}

DRAFT=""
TITLE=""
BODY=""
BODY_FILE=""
BASE_OVERRIDE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --help|-h) usage; exit 0 ;;
    --draft)   DRAFT="--draft"; shift ;;
    --title)   TITLE="${2:-}"; shift 2 ;;
    --body)    BODY="${2:-}"; shift 2 ;;
    --body-file) BODY_FILE="${2:-}"; shift 2 ;;
    --base)    BASE_OVERRIDE="${2:-}"; shift 2 ;;
    *) echo "ERROR: unknown argument: $1" >&2; usage >&2; exit 1 ;;
  esac
done

BRANCH="$(git rev-parse --abbrev-ref HEAD)"

case "$BRANCH" in
  develop|master|main)
    echo "ERROR: refusing to create PR from protected branch '${BRANCH}'." >&2
    echo "       Checkout a feature/* or hotfix/* branch." >&2
    exit 1
    ;;
esac

if [[ -n "$(git status --porcelain)" ]]; then
  echo "ERROR: working tree is not clean. Commit or stash changes first." >&2
  git status --porcelain >&2
  exit 1
fi

TASK_NUM="" TASK_SLUG="" BASE=""
if [[ "$BRANCH" =~ ^feature/([0-9]+)-(.+)$ ]]; then
  TASK_NUM="${BASH_REMATCH[1]}"
  TASK_SLUG="${BASH_REMATCH[2]}"
  BASE="develop"
elif [[ "$BRANCH" =~ ^hotfix/.+$ ]]; then
  BASE="master"
else
  echo "ERROR: branch '${BRANCH}' does not match feature/{N}-{slug} or hotfix/*." >&2
  exit 1
fi

[[ -n "$BASE_OVERRIDE" ]] && BASE="$BASE_OVERRIDE"

# Task resolution (feature branches only).
if [[ -n "$TASK_NUM" ]]; then
  EXPECTED="TASKS/${TASK_NUM}-${TASK_SLUG}.md"
  # shellcheck disable=SC2207
  MATCHES=( $(ls "TASKS/${TASK_NUM}-"*.md 2>/dev/null || true) )

  case "${#MATCHES[@]}" in
    0) echo "ERROR: no TASKS/${TASK_NUM}-*.md found, create task first." >&2; exit 1 ;;
    1) ;;
    *) echo "ERROR: ambiguous task files for #${TASK_NUM}: ${MATCHES[*]}" >&2; exit 1 ;;
  esac

  if [[ "${MATCHES[0]}" != "$EXPECTED" ]]; then
    echo "WARN: expected ${EXPECTED}, found ${MATCHES[0]} — proceeding." >&2
  fi

  TASK_FILE="${MATCHES[0]}"
  STATUS="$(grep -m1 -E '^\*\*Status\*\*:[[:space:]]*' "$TASK_FILE" | sed -E 's/^\*\*Status\*\*:[[:space:]]*//')"
  case "$STATUS" in
    Done)
      echo "ERROR: task already Done, create new task (TASKS/${TASK_NUM}-*.md)." >&2
      exit 1
      ;;
    "In Progress"|Blocked|Planned) ;;
    *)
      echo "ERROR: task Status='${STATUS}' — expected In Progress / Blocked / Planned." >&2
      exit 1
      ;;
  esac

  if [[ -z "$TITLE" ]]; then
    H1="$(grep -m1 -E '^#[[:space:]]*Task[[:space:]]*#' "$TASK_FILE" || true)"
    [[ -n "$H1" ]] && TITLE="$(echo "$H1" | sed -E 's/^#[[:space:]]*Task[[:space:]]*#[0-9]+:[[:space:]]*//')"
    [[ -z "$TITLE" ]] && TITLE="Task #${TASK_NUM}"
  fi
fi

# Body assembly.
if [[ -n "$BODY_FILE" ]]; then
  [[ -f "$BODY_FILE" ]] || { echo "ERROR: --body-file not found: $BODY_FILE" >&2; exit 1; }
  BODY="$(cat "$BODY_FILE")"
fi

if [[ -n "$TASK_NUM" ]] && [[ "$BODY" != *"Closes #${TASK_NUM}"* ]]; then
  BODY="$(printf '%s\n\nCloses #%s' "$BODY" "$TASK_NUM")"
fi

if [[ -n "$TASK_NUM" ]]; then
  TASK_LINK="[[TASKS/${TASK_NUM}-${TASK_SLUG}]]"
  [[ "$BODY" != *"$TASK_LINK"* ]] && BODY="$(printf '%s\n\n---\n📋 Task: %s' "$BODY" "$TASK_LINK")"
fi

if [[ -n "$TASK_NUM" ]]; then
  [[ "$BODY" == *"Closes #${TASK_NUM}"* ]] || { echo "ERROR: body missing 'Closes #${TASK_NUM}'." >&2; exit 1; }
  [[ "$BODY" == *"TASKS/${TASK_NUM}"* ]]      || { echo "ERROR: body missing 'TASKS/${TASK_NUM}-*' reference." >&2; exit 1; }
fi

[[ -z "$TITLE" ]] && { echo "ERROR: empty PR title." >&2; exit 1; }

CMD=(gh pr create --base "$BASE" --title "$TITLE" --body "$BODY")
[[ -n "$DRAFT" ]] && CMD+=("$DRAFT")
"${CMD[@]}"
