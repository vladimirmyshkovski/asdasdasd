###################
# STAGE 1: DEPS
# Copy minimal files needed for pnpm workspace resolution
###################
FROM node:22.9.0-alpine AS deps

WORKDIR /usr/src

# Install pnpm (same version as local)
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Copy pnpm workspace files and lockfile for dependency resolution
COPY pnpm-workspace.yaml .
COPY pnpm-lock.yaml .
COPY package.json .

# Copy ALL modules' package.json files for workspace resolution
COPY modules/common-module/package.json modules/common-module/
COPY modules/gel-module/package.json modules/gel-module/
COPY modules/logger-module/package.json modules/logger-module/
COPY modules/minio-client-module/package.json modules/minio-client-module/
COPY modules/pexels-module/package.json modules/pexels-module/
COPY modules/tgstat-module/package.json modules/tgstat-module/
COPY modules/yandex-kassa-module/package.json modules/yandex-kassa-module/
COPY libs/proto/package.json libs/proto/

# Copy tsconfig configs for build tools
COPY modules/common-module/tsconfig*.json modules/common-module/
COPY modules/gel-module/tsconfig*.json modules/gel-module/
COPY modules/logger-module/tsconfig*.json modules/logger-module/
COPY modules/minio-client-module/tsconfig*.json modules/minio-client-module/
COPY modules/pexels-module/tsconfig*.json modules/pexels-module/
COPY modules/tgstat-module/tsconfig*.json modules/tgstat-module/
COPY modules/yandex-kassa-module/tsconfig*.json modules/yandex-kassa-module/
COPY libs/proto/tsconfig.json libs/proto/

# Copy nest-cli configs if they exist
RUN ls modules/common-module/.nestcli.json 2>/dev/null && \
    cp modules/common-module/.nestcli.json modules/common-module/ || true
RUN ls modules/gel-module/.nestcli.json 2>/dev/null && \
    cp modules/gel-module/.nestcli.json modules/gel-module/ || true
RUN ls modules/logger-module/.nestcli.json 2>/dev/null && \
    cp modules/logger-module/.nestcli.json modules/logger-module/ || true
RUN ls modules/minio-client-module/.nestcli.json 2>/dev/null && \
    cp modules/minio-client-module/.nestcli.json modules/minio-client-module/ || true
RUN ls modules/pexels-module/.nestcli.json 2>/dev/null && \
    cp modules/pexels-module/.nestcli.json modules/pexels-module/ || true
RUN ls modules/tgstat-module/.nestcli.json 2>/dev/null && \
    cp modules/tgstat-module/.nestcli.json modules/tgstat-module/ || true
RUN ls modules/yandex-kassa-module/.nestcli.json 2>/dev/null && \
    cp modules/yandex-kassa-module/.nestcli.json modules/yandex-kassa-module/ || true

# Install deps for proto and required modules
RUN pnpm install \
    --filter @kvads/proto \
    --filter @kvads/common-module \
    --filter @kvads/minio-client-module \
    --filter @kvads/gel-module \
    --filter @kvads/logger-module \
    --filter @kvads/tgstat-module \
    --filter @kvads/yandex-kassa-module \
    --filter @kvads/pexels-module

###################
# STAGE 2: BUILDER
# Build the telegram-service
###################
FROM node:22.9.0-alpine AS builder

WORKDIR /usr/src

ARG GITLAB_AUTH_TOKEN

# Install pnpm (same version as local)
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Copy workspace files
COPY pnpm-workspace.yaml .
COPY pnpm-lock.yaml .
COPY package.json .
COPY tsconfig.json .

# Copy pre-installed node_modules from deps stage
COPY --from=deps /usr/src/node_modules ./node_modules

# Copy source code for all workspace dependencies
COPY modules/common-module modules/common-module/
COPY modules/gel-module modules/gel-module/
COPY modules/logger-module modules/logger-module/
COPY modules/minio-client-module modules/minio-client-module/
COPY modules/pexels-module modules/pexels-module/
COPY modules/tgstat-module modules/tgstat-module/
COPY modules/yandex-kassa-module modules/yandex-kassa-module/
COPY libs/proto libs/proto/
COPY apps/backend/telegram-service apps/backend/telegram-service/
# Копируем edgeql (скомпилированные gel-запросы) — не попадают в dist при nest build
COPY apps/backend/telegram-service/edgeql/ ./apps/backend/telegram-service/edgeql/

# Copy build configs for dependencies
COPY modules/common-module/tsconfig*.json modules/common-module/
COPY modules/gel-module/tsconfig*.json modules/gel-module/
COPY modules/logger-module/tsconfig*.json modules/logger-module/
COPY modules/minio-client-module/tsconfig*.json modules/minio-client-module/
COPY modules/pexels-module/tsconfig*.json modules/pexels-module/
COPY modules/tgstat-module/tsconfig*.json modules/tgstat-module/
COPY modules/yandex-kassa-module/tsconfig*.json modules/yandex-kassa-module/
COPY modules/common-module/package.json modules/common-module/
COPY modules/gel-module/package.json modules/gel-module/
COPY modules/logger-module/package.json modules/logger-module/
COPY modules/minio-client-module/package.json modules/minio-client-module/
COPY modules/pexels-module/package.json modules/pexels-module/
COPY modules/tgstat-module/package.json modules/tgstat-module/
COPY modules/yandex-kassa-module/package.json modules/yandex-kassa-module/
COPY libs/proto/package.json libs/proto/
COPY libs/proto/tsconfig.json libs/proto/

# Copy root nest-cli.json (defines monorepo structure with projects)
COPY nest-cli.json .

# Copy nest-cli configs if they exist
RUN ls modules/common-module/.nestcli.json 2>/dev/null && \
    cp modules/common-module/.nestcli.json modules/common-module/ || true
RUN ls modules/gel-module/.nestcli.json 2>/dev/null && \
    cp modules/gel-module/.nestcli.json modules/gel-module/ || true
RUN ls modules/logger-module/.nestcli.json 2>/dev/null && \
    cp modules/logger-module/.nestcli.json modules/logger-module/ || true
RUN ls modules/minio-client-module/.nestcli.json 2>/dev/null && \
    cp modules/minio-client-module/.nestcli.json modules/minio-client-module/ || true
RUN ls modules/pexels-module/.nestcli.json 2>/dev/null && \
    cp modules/pexels-module/.nestcli.json modules/pexels-module/ || true
RUN ls modules/tgstat-module/.nestcli.json 2>/dev/null && \
    cp modules/tgstat-module/.nestcli.json modules/tgstat-module/ || true
RUN ls modules/yandex-kassa-module/.nestcli.json 2>/dev/null && \
    cp modules/yandex-kassa-module/.nestcli.json modules/yandex-kassa-module/ || true

# Copy telegram-service configs
COPY apps/backend/telegram-service/tsconfig*.json apps/backend/telegram-service/
COPY apps/backend/telegram-service/package.json apps/backend/telegram-service/

# Copy nest-cli for telegram-service if it exists
RUN ls apps/backend/telegram-service/.nestcli.json 2>/dev/null && \
    cp apps/backend/telegram-service/.nestcli.json apps/backend/telegram-service/ || true

# Install all workspace dependencies (including modules not copied yet)
RUN pnpm install

# Build api-gateway using pnpm exec tsc (bypasses global @nestjs/cli TS1240 decorator errors)
# Using pnpm exec to properly resolve the local typescript through pnpm symlink structure
RUN cd /usr/src/apps/backend/telegram-service && pnpm build

###################
# STAGE 3: PRODUCTION
# Minimal runtime image
###################
FROM node:22.9.0-alpine AS production

WORKDIR /usr/src/app

# Create non-root user for security
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

USER appuser

# Copy dist folder
COPY --from=builder --chown=appuser:appgroup /usr/src/apps/backend/telegram-service/dist ./dist

# Copy entire node_modules from builder (includes .pnpm virtual store for proper symlinks)
# This is necessary because pnpm uses symlinks that point to .pnpm store
COPY --from=builder --chown=appuser:appgroup /usr/src/node_modules ./node_modules

# Copy edgeql (скомпилированные gel-запросы) — не попадают в dist при nest build
COPY --from=builder --chown=appuser:appgroup /usr/src/apps/backend/telegram-service/edgeql ./edgeql

EXPOSE 3000

CMD [ "node", "dist/main.js" ]
