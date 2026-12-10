# Task #195: publish dev-stack host ports for minio/console/edgedb

**Status**: Done — merged in PR #239
**Branch**: `feature/195-minio-edge-network`
**Source**: PR #218 (`fix/minio-console-running`, @drdrake6) — ported onto develop

---

## Problem

In `infra/development/docker-compose.yaml` the `db` and `storage` networks are
declared `internal: true`. Docker silently drops host port publishing for a
container whose **every** network is internal: `minio`, `console` and `edgedb`
come up healthy, but `docker inspect` shows
`"NetworkSettings.Ports": {"9000/tcp": null}` and `localhost:9000` refuses
connections. There is no error in the logs.

`minio` additionally had no `ports:` at all (only `expose: 9000`), and
`console` published `9001` while the service listens on `9090`.

## Scope

1. Add a non-internal bridge network `edge`; attach every service that
   publishes a host port (`minio`, `console`, `edgedb`) to it.
2. Publish `127.0.0.1:9000` for minio and `127.0.0.1:9090` for the console
   (loopback only — the stack is for local development).
3. Bind edgedb to `127.0.0.1:5656` as well.
4. Document the Docker behaviour and the new network in `docs/DEPLOYMENT.md`
   and `docs/KNOWN_ISSUES.md` (append-only, §23).

## Acceptance

- [ ] `docker compose -f infra/development/docker-compose.yaml config -q` — valid
- [x] compose model: minio/console/edgedb each publish a loopback port and join
      the non-internal `edge` network (`docker compose config --format json`)
- [x] Docker behaviour reproduced in isolation: a container whose only network is
      `internal: true` reports `"6379/tcp": null`; the same container with `edge`
      publishes the port and answers on it (`redis-cli … ping` → `PONG`)
- [ ] full-stack curl against real minio/console — deferred: this machine cannot
      pull `quay.io/minio/minio` / `ghcr.io/georgmangold/console`
      (`unauthorized: access to the requested resource is not authorized`)
- [x] `docs/DEPLOYMENT.md` networks + dev-port tables match the compose file
- [x] `docs/KNOWN_ISSUES.md` §23 describes symptom/cause/fix (append-only)

## Notes

- PR #218 could not be merged as-is: it branched from `c3f0792fe` (before the
  docs cleanup `bf72f975a`), so `docs/DEPLOYMENT.md` conflicted, and its
  `KNOWN_ISSUES` §22 collided with the already-merged §22 (Quality Gate
  SIGTERM). The compose delta is ported verbatim, the docs are re-applied to
  the current numbering.
- `internal: true` is not used in `infra/local`, `infra/ci` or `infra/test`,
  so only the dev stack was affected.

## Result

Merged in PR #239 (`0a73759aa fix(infra): #195 publish dev-stack host ports for minio/console`).
Structural check and the positive/negative Docker probe are green; the
full-stack `curl` against real minio/console images remains deferred on this
machine (registry pull returns `unauthorized`), so CI/dev machines with
registry access are the first place to run the §23 verification snippet.
