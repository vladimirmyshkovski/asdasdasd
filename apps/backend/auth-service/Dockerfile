# ==========================================
# ЭТАП 1: Базовый образ с pnpm
# ==========================================
FROM node:22.9.0-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV COREPACK_INTEGRITY_KEYS=0
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate 
WORKDIR /usr/src/app

# ==========================================
# ЭТАП 2: Сборка и компиляция TypeScript
# ==========================================
FROM base AS builder
# Копируем файлы конфигурации монорепозитория для установки зависимостей
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
# Копируем исходный код всех приложений и внутренних пакетов
COPY apps/ ./apps/
COPY modules/ ./modules/
COPY libs/ ./libs/
# Копируем edgeql (скомпилированные gel-запросы) — не попадают в dist при nest build
COPY apps/backend/auth-service/edgeql/ ./apps/backend/auth-service/edgeql/
COPY apps/backend/cms-service/edgeql/ ./apps/backend/cms-service/edgeql/
COPY apps/backend/telegram-service/edgeql/ ./apps/backend/telegram-service/edgeql/
COPY apps/backend/payment-service/edgeql/ ./apps/backend/payment-service/edgeql/

# Устанавливаем ВСЕ зависимости (включая devDependencies для компиляции)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# Компилируем TypeScript в чистый JavaScript (директория dist)
# Замените 'auth-service' на имя конкретного приложения в package.json
RUN pnpm --filter auth-service build

# КРИТИЧЕСКИЙ ШАГ ДЛЯ MONOREPO:
# Изолируем скомпилированный сервис и ТОЛЬКО его prod-зависимости в отдельную папку /prod/
RUN pnpm --filter auth-service --prod deploy /prod && \
    cp -r apps/backend/auth-service/dist/ /prod/dist/ && \
    cp -r apps/backend/auth-service/edgeql /prod/dist/apps/backend/auth-service/

# ==========================================
# ЭТАП 3: Финальный минимальный образ для рантайма
# ==========================================
FROM node:22.9.0-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

# Копируем только изолированные prod-зависимости из builder
COPY --from=builder /prod/node_modules ./node_modules
# Копируем только скомпилированный JavaScript код (папку dist)
COPY --from=builder /prod/dist ./dist
COPY --from=builder /prod/package.json ./package.json

# Symlink для gRPC proto файлов: main.ts использует __dirname/../node_modules/@kvads/proto/...
RUN ln -sf /usr/src/app/node_modules /usr/src/app/dist/apps/backend/auth-service/node_modules

# Открываем gRPC или HTTP порт микросервиса
EXPOSE 4001

# Запуск приложения на чистом Node.js без ts-node и лишнего мусора
CMD ["node", "dist/apps/backend/auth-service/src/main.js"]
