# Internal gRPC mTLS (auth-service, cms-service)

The hop `api-gateway → auth-service` and `api-gateway → cms-service` can run
over mutual TLS. The gateway presents a client certificate; the service
requires one. Other internal hops (telegram, payment, billing) stay plaintext
until their own §5 task.

Code lives in `@kvads/common-module` (`lib/grpc/tls.ts`); the server and client
both read file paths from env, so the same code works with compose mounts and
k8s secrets.

## Environment

Server (`auth-service`, `cms-service`):

| Variable | Meaning |
|---|---|
| `GRPC_TLS_CERT` | server certificate path |
| `GRPC_TLS_KEY` | server private key path |
| `GRPC_TLS_CA` | CA used to verify the client certificate |
| `GRPC_TLS_REQUIRE_CLIENT_CERT` | `false` to accept clients without a certificate (default `true`) |

Client (`api-gateway`, auth and cms channels only):

| Variable | Meaning |
|---|---|
| `GRPC_TLS_ENABLED` | `true` to use TLS on the auth/cms channels |
| `GRPC_TLS_CA` | CA used to verify the server certificate |
| `GRPC_TLS_CLIENT_CERT` | gateway client certificate |
| `GRPC_TLS_CLIENT_KEY` | gateway client private key |

Without the server variables the service listens in plaintext in dev/test;
with `NODE_ENV=production` boot fails instead. The gateway's bootstrap
(`assertGrpcClientTls`) refuses to start in production unless
`GRPC_TLS_ENABLED=true`; the check sits there, not in the shared package,
because every service imports the package barrel and only the gateway is a
client of auth/cms.

## Certificates in dev and CI

`infra/certs/generate.sh <dir>` creates a CA, `auth`/`cms` server certs
(SAN `auth`, `cms`, `localhost`) and one gateway client cert. `infra/ci` and
`infra/test` generate them on `up` (into `infra/*/certs`, gitignored) and mount
the directory read-only at `/certs`.

For a one-off local run:

```bash
bash infra/certs/generate.sh /tmp/kvads-certs
GRPC_TLS_ENABLED=true GRPC_TLS_CA=/tmp/kvads-certs/ca.crt \
GRPC_TLS_CLIENT_CERT=/tmp/kvads-certs/client.crt \
GRPC_TLS_CLIENT_KEY=/tmp/kvads-certs/client.key \
  pnpm start:dev
```

## Production

- Mount the CA, server cert/key into the service container; mount the client
  cert/key into the gateway. The CA **private key never goes to a container**.
- Rotation: replace the files and restart both sides. Certificate lifetime is
  bounded by the CA certificate; rotate the CA by trusting a bundle that
  contains both old and new CA certs for one deploy window.

## Health probes

`grpc.health.v1` is served with the same server credentials, so it also
requires a client certificate. Use a probe that can present one
(`grpc_health_probe -tls -tls-ca-cert -tls-client-cert -tls-client-key`).
If the probe cannot carry certificates, set
`GRPC_TLS_REQUIRE_CLIENT_CERT=false`: the port stays encrypted and the signed
`x-internal-context` still guards org-scoped RPCs, but any network peer can
reach the health service. Do not disable TLS itself.

## Verification

`apps/backend/api-gateway/test/grpc-mtls.e2e-spec.ts` runs in the CI e2e stack:
plaintext clients and a TLS client without a certificate are rejected; the
gateway certificate gets `SERVING` from both auth and cms. The credential
resolution (disabled, missing files, file errors) is unit-tested in
`modules/common-module/lib/grpc/tls.spec.ts`.
