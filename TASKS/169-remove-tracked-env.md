# Task #169: Remove tracked .env secrets from git

**Status**: Done
**Branch**: `security/169-remove-tracked-env` (merged, PR #211, squash `380b45951`)

---

## Problem

Six real `.env` files were tracked despite the root `.gitignore` ignoring them:
`auth-service`, `billing-service`, `payment-service`, `telegram-service`,
`frontend/publications`, `modules/tgstat-module`. Values include JWT/SendGrid/Twilio/
payment credentials.

## Fix

- `git rm --cached` all six (local files remain on the developer machine).
- Root `.gitignore` already has `.env` / `.env.*` / `!.env.example`; added the same
  explicit rules to `billing-service/.gitignore`.
- History is **not rewritten**: keys are being rotated by the owner, which removes the
  exposure without force-pushing published branches.

## Acceptance

- `git ls-files | grep .env` returns only `.env.example` files.
- Local `.env` files still exist and are ignored.
- CI build/tests unaffected (env comes from compose/CI variables).

## Done (2026-12-07)

- Merged via PR #211 (squash `380b45951`); no real `.env` tracked; 5 Docker images + e2e green.
- Keys rotation owned by user; history not rewritten.
