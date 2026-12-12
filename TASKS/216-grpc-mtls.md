# Task #216: gRPC mTLS for auth-service and cms-service (plan)

**Status**: Done
**Branch**: `feature/216-grpc-mtls` (merged as `c9c0b9999`, PR #266, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service §5 (+2), cms-service
§5 (+2); both audits note "TLS/mTLS on the gRPC port; TLS is terminated by the
network today".

---

## Decision

App-level **mTLS** on the gRPC hop `api-gateway → auth-service` and
`api-gateway → cms-service`, with one internal CA. The gateway presents a
client certificate; the services require it. This is the strongest closing of
the audit item and does not rely on an external mesh.

## Design

### Certificates

- `infra/certs/generate.sh` (openssl): CA (`ca.crt`/`ca.key`), server certs
  for `auth` and `cms` (SAN `DNS:auth`, `DNS:cms`, `DNS:localhost`), and a
  gateway client cert (`client.crt`/`client.key`).
- Dev/test/ci: compose init container generates them into a shared volume;
  gateway and services mount it read-only.
- Production: mount from secrets at the paths below; the CA key never ships
  to a container.
- Rotation: restart both sides with the new certs; CA rotation window is
  bounded by the old cert validity (document it).

### Services (auth-service, cms-service)

- Env: `GRPC_TLS_CERT`, `GRPC_TLS_KEY`, `GRPC_TLS_CA`,
  `GRPC_TLS_REQUIRE_CLIENT_CERT` (default `true` when TLS is on).
- `main.ts` builds
  `ServerCredentials.createSsl(ca, [{ cert, key }], requireClientCert)` and
  passes it as `GrpcOptions.options.credentials`. A malformed/missing cert in
  production fails the boot (same style as `INTERNAL_CONTEXT_SECRET`).
- Health probes: decide whether `grpc.health.v1` needs a client cert. A
  k8s probe cannot present one by default, so either use `grpc_health_probe
  -tls -tls-ca-cert ...` or keep health available without client cert
  (`checkClientCertificate=false`) and rely on the signed internal context +
  network policy for health. Prefer the probe-with-cert route; document the
  fallback.

### Gateway

- Env: `GRPC_TLS_CA`, `GRPC_TLS_CLIENT_CERT`, `GRPC_TLS_CLIENT_KEY`,
  `GRPC_TLS_ENABLED` (off by default outside production).
- Client credentials `grpc.credentials.createSsl(ca, cert, key)` for the auth
  and cms clients only; other services stay on `createInsecure()` until their
  own §5 task.
- Verify Nest `GrpcOptions.options.credentials` is accepted by the client
  proxy (it passes options to `@grpc/grpc-js`); otherwise use
  `channelOptions`/`grpc.credentials` via the client options mega-map in
  `modules/common-module`.

### Tests / acceptance

- unit: credential resolution (enabled/disabled, missing file fail-fast)
- e2e stack with TLS on: existing auth/cms suites stay green
- negative: plaintext client to the TLS port fails; client without a cert is
  rejected while `GRPC_TLS_REQUIRE_CLIENT_CERT=true`
- readiness JSON/MD updated for both domains; compose/env examples and
  `docs/auth/grpc/README.md` document the contract

## Risks

- Cert distribution in compose volumes adds startup ordering (init container)
  and a failure mode where services boot before certs exist → depend_on.
- If probes cannot carry certs, mTLS on the health service needs an explicit
  exception; do not silently downgrade the whole server.
- Self-signed dev certs must never be reused in production; generate per
  environment and keep the CA key out of images.
