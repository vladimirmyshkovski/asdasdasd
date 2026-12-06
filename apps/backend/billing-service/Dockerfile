# syntax=docker/dockerfile:1.6
# ==========================================
# Stage 1: Builder
# ==========================================
FROM node:22.9.0-alpine AS builder
WORKDIR /usr/src/app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Copy only what's needed for pnpm install (cache layer)
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json tsconfig.json .npmrc ./
COPY apps/ ./apps/
COPY modules/ ./modules/
COPY libs/ ./libs/

# Service-specific edgeql (compiled gel queries, not in dist/)
COPY apps/backend/billing-service/edgeql/ ./apps/backend/billing-service/edgeql/

# Install all deps (incl. devDependencies for compilation)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# protoc is required by @kvads/proto build (generate .pb.ts before tsc)
RUN apk add --no-cache protobuf

# Pre-build workspace dependencies so they have dist/ available
RUN pnpm --filter @kvads/proto build && \
    pnpm --filter @kvads/common-module build && \
    pnpm --filter @kvads/gel-module build && \
    pnpm --filter @kvads/logger-module build && \
    pnpm --filter @kvads/sentry-module build && \
    pnpm --filter @kvads/novu-module build && \
    pnpm --filter @kvads/posthog-module build

# Build the service
RUN pnpm --filter @kvads/billing-service build

# Deploy prod-only deps + dist + edgeql to /prod (self-contained)
RUN pnpm --filter @kvads/billing-service --prod deploy /prod && \
    cp -r apps/backend/billing-service/dist/ /prod/dist/ && \
    cp -r apps/backend/billing-service/edgeql/ /prod/edgeql/ && \
    # Copy dist/ of workspace packages (pnpm deploy doesn't include them)
    for mod in @kvads/gel-module @kvads/common-module @kvads/logger-module @kvads/proto @kvads/sentry-module @kvads/novu-module @kvads/posthog-module; do \
        pkg_name=${mod#@kvads/}; \
        if [ -d "modules/$pkg_name/dist" ]; then \
            cp -r "modules/$pkg_name/dist" "/prod/node_modules/$mod/dist" 2>/dev/null || true; \
        fi; \
        if [ -d "libs/$pkg_name/dist" ]; then \
            cp -r "libs/$pkg_name/dist" "/prod/node_modules/$mod/dist" 2>/dev/null || true; \
        fi; \
    done

# ==========================================
# Stage 2: Runner (minimal production image)
# ==========================================
FROM node:22.9.0-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

# Self-contained prod deployment
COPY --from=builder /prod/node_modules ./node_modules
COPY --from=builder /prod/dist ./dist
COPY --from=builder /prod/package.json ./package.json
COPY --from=builder /prod/edgeql ./edgeql

EXPOSE 4005
CMD ["node", "dist/main.js"]
