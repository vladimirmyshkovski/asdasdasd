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

# Install all deps (incl. devDependencies for compilation)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --store-dir=/pnpm/store

# Pre-build workspace dependencies so they have dist/ available
# .pb.ts artifacts are committed, so tsc alone builds the proto package
RUN pnpm --filter @kvads/proto exec tsc && \
    pnpm --filter @kvads/common-module build && \
    pnpm --filter @kvads/minio-client-module build && \
    pnpm --filter @kvads/posthog-module build && \
    pnpm --filter @kvads/sentry-module build

# Build the service
RUN pnpm --filter api-gateway build

# Deploy prod-only deps + dist + edgeql to /prod (self-contained)
RUN pnpm --filter api-gateway --prod deploy /prod && \
    cp -r apps/backend/api-gateway/dist/ /prod/dist/ && \
    # Copy dist/ of workspace packages (pnpm deploy doesn't include them)
    for mod in @kvads/gel-module @kvads/common-module @kvads/logger-module @kvads/minio-client-module @kvads/proto; do \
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
COPY --from=builder /prod/node_modules/@kvads/proto /libs/proto
RUN ln -s /usr/src/app/node_modules /libs/node_modules
RUN for pkg_dir in /usr/src/app/node_modules/.pnpm/@kvads+*; do \
    if [ -d "$pkg_dir/node_modules" ]; then \
        mkdir -p "$pkg_dir/node_modules/libs" && ln -sfn /libs/proto "$pkg_dir/node_modules/libs/proto" 2>/dev/null || true; \
        for sub_pkg in "$pkg_dir/node_modules/@kvads/"*/; do \
            sub_pkg="${sub_pkg%/}"; \
            if [ -d "$sub_pkg/node_modules" ]; then \
                mkdir -p "$sub_pkg/node_modules/@kvads" && ln -sfn /libs/proto "$sub_pkg/node_modules/@kvads/proto" 2>/dev/null || true; \
            fi; \
        done; \
    fi; \
done

EXPOSE 4000
RUN mkdir -p src
CMD ["node", "dist/main.js"]
