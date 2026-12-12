# Task #221: auth-service §12 — collapse the service try/catch boilerplate

**Status**: In Progress
**Branch**: `feature/221-auth-service-catch-helper`
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service `t3_backlog`
§12 ("Collapse the provider try/catch envelope boilerplate");
`docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md`.

---

## Problem

Every auth-service method wraps its body in the same catch:

```ts
} catch (error) {
  this.logger.error(
    'createOrganization failed',
    error instanceof Error ? error.stack : String(error),
  );
  throw rpcError('Unrecognized error!', status.INTERNAL);
}
```

That block repeats **35 times** across seven services (organization 8,
invitation 6, team 5, role 5, member 5, apikey 4, auth 1, plus the four apikey
variants that throw a method-specific message). The only variation is the log
label and, for apikey, the thrown message.

## Design

- `logAndFailRpc(logger, label, error, message = 'Unrecognized error!')` in
  `src/common/rpc-error.ts` — logs the stack and throws
  `rpcError(message, INTERNAL)`; return type `never`.
- Every catch body becomes a one-line call; apikey passes its specific
  message, everything else keeps the default. Behaviour is unchanged: the
  same log line, the same gRPC status and message.
- `audit-log.service.ts` keeps its catch — it logs and **swallows** (audit
  write failures must not fail the business call), so it is not boilerplate.
- Unit spec for the helper: default message, custom message, non-Error
  values, log call.

## Acceptance

- [x] One helper; 35 catch bodies collapsed to one line each
- [x] Log label and thrown message preserved exactly
- [x] audit-log's swallow-on-failure catch untouched
- [x] Unit spec covers default/custom message and non-Error input
- [x] Readiness JSON/MD: auth-service §12 removed, milestone added
