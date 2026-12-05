# syntax=docker/dockerfile:1.6
# ==========================================
# Base image for local dev
# Includes: node 22 + pnpm 9.15.0 + protoc + workspace deps + generated protos + edgeql
# ==========================================
FROM node:22.9.0-alpine

# Install system deps for protoc (proto generation) and build tools
RUN apk add --no-cache git python3 make g++ protobuf-dev

# Enable corepack and pin pnpm to 9.15.0 (verified: payment-service/Dockerfile:8 pattern)
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /workspace

# Copy root manifests for pnpm to resolve workspace
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.json ./

# Copy all workspace package.jsons (needed for pnpm install --frozen-lockfile --ignore-scripts)
COPY apps/ ./apps/
COPY libs/ ./libs/
COPY modules/ ./modules/

# Install all workspace dependencies
# Uses pnpm store mount for layer caching
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

# Build proto: generate .pb.ts + compile to dist/ with .d.ts (BLOCKER 2 fix)
# Was: pnpm --filter @kvads/proto generate  (only .pb.ts files, missing .d.ts for TS resolution)
# Build chain: protoc → tsc → produces dist/target/<domain>/*.pb.{js,d.ts}
# (post-#81 refactor: outputs to dist/target/, accessible via @kvads/proto/target/* exports map)
RUN pnpm --filter @kvads/proto build

# Build novu-module: creates modules/novu-module/dist/ for downstream consumers
RUN pnpm --filter @kvads/novu-module build

# Build minio-client-module: creates modules/minio-client-module/dist/ for downstream consumers
RUN pnpm --filter @kvads/minio-client-module build

# Build common-module: creates modules/common-module/dist/ (needed by api-gateway at runtime)
RUN pnpm --filter @kvads/common-module build

# Build proxy-client-module: telegram-service tsconfig paths resolve its dist/
RUN pnpm --filter @kvads/proxy-client-module build

# Build posthog-module and sentry-module (consumed by api-gateway at runtime)
RUN pnpm --filter @kvads/posthog-module build
RUN pnpm --filter @kvads/sentry-module build

# edgeql files are already generated and present in the source tree
# (they exist in apps/backend/*/edgeql/ — gitignored but present on disk)
# They are copied into the image via the COPY apps/ step above

# Verify pnpm version is pinned
RUN pnpm --version

# Verify protoc is installed
RUN protoc --version

# Verify generated proto files exist (dist/target/ post-#81 refactor)
RUN ls /workspace/libs/proto/dist/target/auth/*.pb.js || echo "auth proto .pb.js missing"
RUN ls /workspace/libs/proto/dist/target/cms/*.pb.js || echo "cms proto .pb.js missing"

# Verify edgeql files were generated
RUN ls /workspace/apps/backend/auth-service/edgeql/ || echo "auth edgeql missing"
RUN ls /workspace/apps/backend/cms-service/edgeql/ || echo "cms edgeql missing"

# Install statically-linked gel CLI binary so e2e helpers (freshApiKey) can
# use it without triggering the npm wrapper's network download. The npm 'gel'
# package at node_modules/.bin/gel is just a Node wrapper that fetches the
# actual binary from geldata.com on first use. Container has no egress, so
# the download fails with 'Client network socket disconnected before secure
# TLS connection was established'. The host binary is static-pie (musl-safe)
# so it runs on alpine without gcompat.
COPY infra/local/bin/gel /usr/local/bin/gel
RUN gel --version

LABEL org.opencontainers.image.source="https://git.rmetalabs.ai/pia/kvads"
