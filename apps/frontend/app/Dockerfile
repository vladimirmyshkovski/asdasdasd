# syntax=docker/dockerfile:1.6
# ==========================================
# Stage 1: Builder
# ==========================================
FROM node:22.23.4-alpine AS builder
WORKDIR /usr/src/app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Copy workspace config and lock file
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json tsconfig.json ./
COPY apps/ ./apps/
COPY modules/ ./modules/
COPY libs/ ./libs/

# Install all deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Pre-build workspace dependencies (codegen + compile)
RUN pnpm --filter @kvads/gql generate && pnpm --filter @kvads/gql build


# Public Sentry build-time config: an empty DSN keeps the SDK out of the bundle.
ARG PUBLIC_SENTRY_DSN=
ARG PUBLIC_SENTRY_RELEASE=
ENV PUBLIC_SENTRY_DSN=$PUBLIC_SENTRY_DSN \
    PUBLIC_SENTRY_RELEASE=$PUBLIC_SENTRY_RELEASE

# Build the app
RUN pnpm --filter app build

# Deploy prod-only deps + dist to /prod
RUN pnpm --filter app --prod deploy /prod && \
    cp -r apps/frontend/app/dist/ /prod/dist/ && \
    # Copy dist/ of workspace packages
    for mod in @kvads/gql; do \
        pkg_name=${mod#@kvads/}; \
        if [ -d "libs/$pkg_name/dist" ]; then \
            cp -r "libs/$pkg_name/dist" "/prod/node_modules/$mod/dist" 2>/dev/null || true; \
        fi; \
    done

# ==========================================
# Stage 2: Runner
# ==========================================
FROM node:22.23.4-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321

COPY --from=builder /prod/node_modules ./node_modules
COPY --from=builder /prod/dist ./dist
COPY --from=builder /prod/package.json ./package.json

EXPOSE 4321
CMD ["node", "dist/server/entry.mjs"]
