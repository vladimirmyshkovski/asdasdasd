# DEPLOYMENT.md

## Содержание

1. [Обзор архитектуры развёртывания](#1-обзор-архитектуры-развёртывания)
2. [Развёртывание в разработке (Local)](#2-развёртывание-в-разработке-local)
3. [Развёртывание в разработке (Development)](#3-развёртывание-в-разработке-development)
4. [Переменные окружения](#4-переменные-окружения)
5. [Сборка Docker-образов](#5-сборка-docker-образов)
6. [CI/CD триггеры развёртывания](#6-cicd-триггеры-развёртывания)
7. [Production-развёртывание](#7-production-развёртывание)
8. [Стратегия zero-downtime](#8-стратегия-zero-downtime)
9. [Мониторинг и логирование](#9-мониторинг-и-логирование)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Обзор архитектуры развёртывания

### 1.1 Среды развёртывания

Проект поддерживает три среды развёртывания:

| Среда | Назначение | Структура |
|-------|------------|-----------|
| `infra/local` | Локальная разработка с hot-reload | docker-compose + volumes |
| `infra/development` | Dev-сервер, CI/CD результат | docker-compose (production-образы) |
| `infra/test` | E2E-тестирование | docker-compose + jest |

### 1.2 Сервисная архитектура

```
┌─────────────────────────────────────────────────────────────────┐
│                         nginx (:80, :443)                        │
│                    Reverse proxy, маршрутизация                   │
└────────────┬──────────────────┬──────────────────┬─────────────┘
             │                  │                  │
      ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
      │  frontend    │   │  frontend    │   │  api-gateway │
      │  app (:4321) │   │  site (:4321) │   │   (:4000)    │
      └──────────────┘   └──────────────┘   └──────┬───────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              │                     │                     │
                      ┌──────▼──────┐       ┌──────▼──────┐       ┌──────▼──────┐
                      │  auth-service│       │  cms-service │       │telegram-service│
                      │   (:4001)    │       │   (:4002)    │       │   (:4003)    │
                      │  Gel branch  │       │  Gel branch  │       │  Gel branch  │
                      └──────────────┘       └──────────────┘       └──────────────┘
                              │                     │                     │
                              └─────────────────────┼─────────────────────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              │                     │                     │
                      ┌──────▼──────┐       ┌──────▼──────┐       ┌──────▼──────┐
                      │    redis     │       │   edgedb     │       │    minio    │
                      │   (:6379)    │       │   (:5656)    │       │   (:9000)   │
                      └─────────────┘       └──────────────┘       └─────────────┘
```

### 1.3 Сети Docker

| Сеть | Тип | Назначение |
|------|-----|------------|
| `web` | bridge | nginx и внешний мир |
| `frontend` | bridge | nginx -> frontend |
| `grpc` | bridge (internal) | gRPC между api-gateway и сервисами |
| `cache` | bridge (internal) | Redis для всех сервисов |
| `db` | bridge (internal) | EdgeDB и MinIO |
| `storage` | bridge (internal) | S3-совместимое хранилище |
| `edge` | bridge | Сервисы с опубликованными на хосте портами (minio, console, edgedb) |
| `monitoring` | bridge | Loki + Promtail + Grafana |

> **Важно:** Docker не публикует host-порты для контейнеров, у которых **все** сети помечены `internal: true` — биндинг молча теряется. Поэтому `minio`, `console` и `edgedb` дополнительно подключены к не-internal сети `edge`. Подробности — `docs/KNOWN_ISSUES.md` §22.

---

## 2. Развёртывание в разработке (Local)

### 2.1 Быстрый старт

Локальное окружение включает hot-reload для всех сервисов через volume mounts.

```bash
cd infra/local
cp .env.example .env

# Добавить в /etc/hosts:
# 127.0.0.1 website.local
# 127.0.0.1 app.website.local
# 127.0.0.1 api.website.local

docker compose up
```

### 2.2 Сервисы и порты (infra/local)

| Сервис | Внутренний порт | Хост-порт | Описание |
|--------|-----------------|-----------|----------|
| `nginx` | 80 | 80 | Reverse proxy |
| `app` | 4321 | — | Astro-фронтенд (hot-reload) |
| `site` | 4321 | — | Astro-фронтенд (hot-reload) |
| `api` | 4000 | — | API Gateway (hot-reload) |
| `auth` | 4001 | 127.0.0.1:4001 | Auth Service (gRPC) |
| `cms` | 4002 | 127.0.0.1:4002 | CMS Service (gRPC) |
| `telegram` | 4003 | 127.0.0.1:4003 | Telegram Service (gRPC) |
| `payment` | 4004 | 127.0.0.1:4004 | Payment Service (gRPC) |
| `edgedb` | 5656 | 127.0.0.1:5656 | Gel database |
| `redis` | 6379 | — | Cache |
| `minio` | 9000 | — | S3 storage (profile=storage) |
| `console` | 9090 | 127.0.0.1:9001 | MinIO console (profile=storage) |
| `meilisearch` | 7700 | — | Search engine (profile=storage) |

### 2.3 Запуск с дополнительными сервисами

```bash
# С MinIO и Meilisearch
docker compose --profile storage up
```

### 2.4 Особенности локального окружения

- **Hot-reload**: CHOKIDAR_USEPOLLING=true и WATCHPACK_POLLING=true включены для всех сервисов
- **Volume mounts**: исходный код монтируется read-only в контейнеры
- **EdgeDB branches**: 5 баз данных (auth, api, cms, telegram, payment)
- **gRPC порты**: привязаны к 127.0.0.1 для тестирования через Kreya

### 2.5 Проверка работоспособности

```bash
# Проверка статуса контейнеров
docker compose ps

# Проверка логов
docker compose logs -f api

# Проверка EdgeDB
docker compose exec edgedb gel database list

# Подключение к EdgeDB
docker compose exec edgedb gel -d auth
```

---

## 3. Развёртывание в разработке (Development)

### 3.1 Обзор

Окружение `infra/development` развёртывается на dev-сервере и использует production-образы без hot-reload. Это финальная среда для проверки перед production.

```bash
cd infra/development
docker compose up -d
```

### 3.2 Сервисы и порты (infra/development)

| Сервис | Внутренний порт | Хост-порт | Описание |
|--------|-----------------|-----------|----------|
| `nginx` | 80 | 80, 443 | Reverse proxy |
| `app` | 4321 | — | Astro-фронтенд |
| `site` | 4321 | — | Astro-фронтенд |
| `api` | 4000 | — | API Gateway |
| `auth` | 4001 | — | Auth Service |
| `cms` | 4002 | — | CMS Service |
| `telegram` | 4003 | — | Telegram Service |
| `payment` | 4004 | — | Payment Service |
| `redis` | 6379 | — | Redis Stack |
| `edgedb` | 5656 | 127.0.0.1:5656 | Gel database |
| `minio` | 9000 | 127.0.0.1:9000 | S3 storage |
| `console` | 9090 | 127.0.0.1:9090 | MinIO console |
| `meilisearch` | 7700 | — | Search engine |
| `loki` | 3100 | — | Log aggregation |
| `promtail` | — | — | Log collector |
| `grafana` | 3000 | 3002 | Metrics dashboard |

### 3.3 Отличия от локального окружения

| Параметр | infra/local | infra/development |
|----------|--------------|-------------------|
| Hot-reload | Да (volumes) | Нет (production images) |
| Домены | .local | .com |
| EdgeDB branches | 5 (включая payment) | 4 (без payment) |
| Storage stack | minio + meilisearch | Полный стек |
| gRPC порты наружу | 4001-4004 | Не暴露 |
| Мониторинг | Нет | Loki + Promtail + Grafana |

---

## 4. Переменные окружения

### 4.1 Структура .env

```bash
# ===========================================
# База данных
# ===========================================
EDGEDB_PASSWORD=secret
EDGEDB_PORT=5656

# ===========================================
# Порты сервисов
# ===========================================
REDIS_PASSWORD=
NGINX_HTTP_PORT=80
API_GATEWAY_PORT=4000
GRPC_AUTH_PORT=4001
GRPC_CMS_PORT=4002
GRPC_TELEGRAM_PORT=4003
GRPC_PAYMENT_PORT=4004

# ===========================================
# Хранилище
# ===========================================
MINIO_ROOT_USER=username
MINIO_ROOT_PASSWORD=password

# ===========================================
# Поиск
# ===========================================
MEILI_MASTER_KEY=development_master_key
```

### 4.2 Переменные для Docker Build

| Переменная | Описание | Пример значения |
|------------|----------|-----------------|
| `NODE_ENV` | Среда выполнения | `production` |
| `PORT` | Порт приложения | `4000`, `4321` |
| `HOST` | Хост для прослушивания | `0.0.0.0` |
| `GEL_DSN` | Connection string для Gel | `gel://edgedb:secret@edgedb:5656/main` |
| `GEL_CLIENT_TLS_SECURITY` | TLS режим для Gel | `insecure` (dev), `no_verify` (prod) |

### 4.3 Пример production .env

```bash
# Production Environment Variables
NODE_ENV=production
PORT=4000

# Gel Database
GEL_DSN=gel://edgedb:secret@edgedb.prod.svc.cluster.local:5656/main
GEL_CLIENT_TLS_SECURITY=no_verify

# Redis
REDIS_HOST=redis.prod.svc.cluster.local
REDIS_PORT=6379
REDIS_PASSWORD=your-secure-password

# Sentry
SENTRY_DSN=https://example@sentry.io/project

# Frontend URLs
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_SITE_URL=https://example.com
```

### 4.4 Управление секретами

```bash
# Локально: .env файл (не коммитится в git)
cp infra/local/.env.example infra/local/.env

# Development: передаётся через GitHub Actions secrets
# SSH_HOST, SSH_USER, SSH_PORT, SSH_PRIVATE_KEY, GHCR_PAT

# Production: Kubernetes secrets или Vault
```

---

## 5. Сборка Docker-образов

### 5.1 Multi-stage Dockerfile

Каждый сервис использует multi-stage build для минимизации размера production-образа.

```dockerfile
# syntax=docker/dockerfile:1.6

# ===========================================
# Stage 1: Builder
# ===========================================
FROM node:22.9.0-alpine AS builder
WORKDIR /usr/src/app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/ ./apps/
COPY modules/ ./modules/
COPY libs/ ./libs/

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

RUN pnpm --filter @kvads/proto build && \
    pnpm --filter @kvads/common-module build && \
    pnpm --filter @kvads/minio-client-module build && \
    pnpm --filter @kvads/posthog-module build && \
    pnpm --filter @kvads/sentry-module build

RUN pnpm --filter api-gateway build

# Deploy prod-only deps + dist + edgeql
RUN pnpm --filter api-gateway --prod deploy /prod && \
    cp -r apps/backend/api-gateway/dist/ /prod/dist/

# ===========================================
# Stage 2: Runner (minimal production image)
# ===========================================
FROM node:22.9.0-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY --from=builder /prod/node_modules ./node_modules
COPY --from=builder /prod/dist ./dist
COPY --from=builder /prod/package.json ./package.json

EXPOSE 4000
CMD ["node", "dist/main.js"]
```

### 5.2 Сборка всех сервисов

```bash
# Собрать все образы локально
docker build \
  --file apps/backend/api-gateway/Dockerfile \
  --tag api-gateway:latest \
  .

docker build \
  --file apps/backend/auth-service/Dockerfile \
  --tag auth-service:latest \
  .

# Или через pnpm (если есть скрипт)
pnpm build:sequential
```

### 5.3 Кэширование Buildx

```bash
# Настройка Buildx для GitHub Actions cache
docker buildx create --use
docker buildx inspect --bootstrap

# Очистка кэша
docker buildx prune
```

---

## 6. CI/CD триггеры развёртывания

### 6.1 Workflow триггеры

| Workflow | Триггер | Назначение |
|----------|---------|------------|
| `dev.yml` | PR в develop | Запускает quality-gate + task-lifecycle-check |
| `quality-gate.yml` | Вызывается из других workflows | Линтинг + последовательная сборка |
| `build.yml` | Вызывается (workflow_call) | Сборка Docker-образов для всех сервисов |
| `e2e.yml` | PR в develop (опционально) | E2E тесты |
| `deploy.yml` | Вызывается после e2e | Развёртывание на dev-сервере |
| `push.yml` | Вызывается | Push образов в registry |
| `release.yml` | После e2e (workflow_run) | semantic-release |

### 6.2 Dev CI/CD Pipeline

```
PR в develop
    │
    ▼
┌─────────────────────┐
│   dev.yml workflow  │
│  (Quality Gate +    │
│   Task Lifecycle)    │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  quality-gate.yml   │
│  1. lint            │
│  2. build:sequential│
└─────────┬───────────┘
          │
          ▼
   (e2e.yml закомментирован)
          │
          ▼
┌─────────────────────┐
│   deploy.yml        │
│  (если e2e готов)   │
│  1. docker compose   │
│  2. SSH deploy      │
└─────────────────────┘
```

### 6.3 GitHub Actions secrets

Для развёртывания необходимы следующие secrets:

```bash
#SSH доступ
SSH_HOST=dev.example.com
SSH_USER=deploy
SSH_PORT=22
SSH_PRIVATE_KEY=<private-key>

# Container registry
GHCR_PAT=<github-package-registry-token>
```

### 6.4 Deploy workflow (deploy.yml)

```yaml
name: Deploy

on:
  workflow_call:
    inputs:
      environment:
        type: string
        default: 'dev'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Login to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GHCR_PAT }}

      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.SSH_HOST }}
          username: ${{ secrets.SSH_USER }}
          port: ${{ secrets.SSH_PORT }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          envs: ENVIRONMENT
          script: |
            export ENVIRONMENT=${{ inputs.environment }}
            if [ "$ENVIRONMENT" = "dev" ]; then
              tag="latest"
            else
              tag="stable"
            fi
            docker compose -f infra/development/docker-compose.yml pull
            docker compose -f infra/development/docker-compose.yml up -d --remove-orphans
```

### 6.4 Build workflow (build.yml)

Собирает Docker-образы для всех сервисов:

```yaml
jobs:
  build-and-push:
    strategy:
      fail-fast: false
      matrix:
        include:
          - service: api-gateway
            file: apps/backend/api-gateway/Dockerfile
          - service: auth-service
            file: apps/backend/auth-service/Dockerfile
          - service: cms-service
            file: apps/backend/cms-service/Dockerfile
          - service: telegram-service
            file: apps/backend/telegram-service/Dockerfile
          - service: app
            file: apps/frontend/app/Dockerfile
          - service: site
            file: apps/frontend/site/Dockerfile
```

---

## 7. Production-развёртывание

### 7.1 Kubernetes-ориентированная архитектура

Production-развёртывание планируется на Kubernetes (K8s).существующие Docker Compose конфигурации служат основой для будущих Kubernetes-манифестов.

### 7.2 Манифесты Kubernetes (REFERENСЫ)

Следующие манифесты должны быть созданы в `infra/kubernetes/`:

```
infra/kubernetes/
├── base/
│   ├── namespace.yaml
│   ├── common-env.yaml
│   └── storage-class.yaml
├── services/
│   ├── api-gateway/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── hpa.yaml
│   │   └── ingress.yaml
│   ├── auth-service/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── hpa.yaml
│   ├── cms-service/
│   ├── telegram-service/
│   └── payment-service/
├── frontend/
│   ├── app/
│   │   ├── deployment.yaml
│   │   └── ingress.yaml
│   └── site/
├── datastores/
│   ├── edgedb/
│   │   ├── statefulset.yaml
│   │   └── service.yaml
│   ├── redis/
│   │   ├── statefulset.yaml
│   │   └── service.yaml
│   └── minio/
│       └── statefulset.yaml
└── monitoring/
    ├── loki/
    ├── promtail/
    └── grafana/
```

### 7.3 Пример Deployment (api-gateway)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: kvads
  labels:
    app: api-gateway
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
        - name: api-gateway
          image: ghcr.io/kvads/api-gateway:latest
          ports:
            - containerPort: 4000
          env:
            - name: NODE_ENV
              value: "production"
            - name: PORT
              value: "4000"
            - name: GEL_DSN
              valueFrom:
                secretKeyRef:
                  name: gel-credentials
                  key: dsn
          resources:
            requests:
              memory: "256Mi"
              cpu: "100m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 4000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 4000
            initialDelaySeconds: 5
            periodSeconds: 5
```

### 7.4 HorizontalPodAutoscaler

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
  namespace: kvads
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

### 7.5 Ingress с TLS

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: kvads-ingress
  namespace: kvads
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - api.example.com
        - app.example.com
        - example.com
      secretName: kvads-tls
  rules:
    - host: api.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api-gateway
                port:
                  number: 4000
```

### 7.6 Стратегия развёртывания

#### Rolling Update (по умолчанию)

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

#### Blue-Green (для критических сервисов)

```bash
# Развёртывание новой версии параллельно
kubectl apply -f deployment-v2.yaml

# Проверка новой версии
kubectl rollout status deployment/api-gateway-v2

# Переключение трафика
kubectl patch service api-gateway -p '{"spec":{"selector":{"version":"v2"}}}'

# Откат при необходимости
kubectl rollout undo deployment/api-gateway
```

### 7.7 Helm vs Kustomize

Для управления конфигурацией рекомендуется:

- **Helm**: для сложных сервисов с множеством параметров (EdgeDB, Redis)
- **Kustomize**: для кастомизации базовых манифестов под окружения

```bash
# Helm install
helm install kvads ./charts/kvads \
  --namespace kvads \
  --create-namespace \
  --values ./charts/kvads/values-production.yaml

# Kustomize overlay
kubectl apply -k infra/kubernetes/overlays/production
```

---

## 8. Стратегия zero-downtime

### 8.1 Принципы

1. **Всегда запускай минимум 2 реплики** для каждого сервиса
2. **Используй readinessProbe** для проверки готовности
3. **Не останавливай старые поды** пока новые не готовы
4. **Используй graceful shutdown** для завершения соединений

### 8.2 Graceful Shutdown

```typescript
// В NestJS main.ts
app.enableShutdownHooks();

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await app.close();
  process.exit(0);
});
```

### 8.3 Database migrations

```bash
# Никогда не мигрируй базу данных во время deploy
# Всегда мигрируй до развёртывания новой версии

# 1. Миграция (выполняется вручную или отдельным job)
kubectl exec -it deployment/api-gateway -- sh -c "pnpm run migrate"

# 2. Проверка миграции
kubectl exec -it deployment/api-gateway -- sh -c "pnpm run migrate:status"

# 3. Развёртывание новой версии
kubectl apply -f deployment-v2.yaml
```

### 8.4 Очередь сообщений (future)

Для асинхронной коммуникации между сервисами планируется использовать NATS или Apache Kafka для обеспечения надёжности при zero-downtime deploy.

---

## 9. Мониторинг и логирование

### 9.1 Стек мониторинга

В `infra/development` развёрнут полный стек:

```
Prometheus → Grafana (metrics)
Loki → Grafana (logs)
Promtail (log collection)
```

### 9.2 Доступ к сервисам мониторинга

| Сервис | URL | Порт | Credentials |
|--------|-----|------|-------------|
| Grafana | http://localhost:3002 | 3002 | admin/admin |
| Loki | http://localhost:3100 | 3100 | — |
| Prometheus | (future) | 9090 | — |

### 9.3 Логирование

```bash
# Просмотр логов всех сервисов
docker compose -f infra/development/docker-compose.yml logs -f

# Просмотр логов конкретного сервиса
docker compose -f infra/development/docker-compose.yml logs -f api

# Просмотр логов с timestamps
docker compose -f infra/development/docker-compose.yml logs -f -t
```

### 9.4 Kubernetes monitoring (future)

Для production рекомендуется:

```yaml
# Prometheus Operator
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: api-gateway-monitor
spec:
  selector:
    matchLabels:
      app: api-gateway
  endpoints:
    - port: metrics
      path: /metrics
```

---

## 10. Troubleshooting

### 10.1 Частые проблемы

#### Порт уже занят

```bash
# Проверка занятого порта
docker ps | grep <port>
ss -tlnp | grep <port>

# Убить процесс на порту
fuser -k <port>/tcp
```

#### EdgeDB не стартует

```bash
# Удалить volumes и пересоздать
docker compose -f infra/local/docker-compose.yml down -v
docker compose -f infra/local/docker-compose.yml up

# Проверка логов
docker compose logs edgedb
```

#### Hot-reload не работает

```bash
# Убедиться что CHOKIDAR_USEPOLLING=true
# Для macOS Docker Desktop это обязательно

# Проверить volume mounts
docker compose -f infra/local/docker-compose.yml config
```

#### Образ не найден при деплое

```bash
# Логин в GitHub Container Registry
echo $GHCR_PAT | docker login ghcr.io -u $GITHUB_ACTOR --password-stdin

# Pull образа вручную
docker pull ghcr.io/kvads/api-gateway:latest
```

### 10.2 Проверка здоровья сервисов

```bash
# Все контейнеры
docker compose -f infra/development/docker-compose.yml ps

# Проверка Healthcheck
docker inspect --format='{{json .State.Health}}' <container_name>

# Статус EdgeDB
docker compose exec edgedb gel database list
```

### 10.3 Сеть

```bash
# Проверка сетей
docker network ls
docker network inspect infra_local_grpc

# DNS resolving
docker compose exec api ping auth
docker compose exec api nslookup edgedb
```

---

## 11. Контакты и поддержка

Для вопросов по развёртыванию обращаться к команде DevOps.

Подробнее о CI/CD в `docs/CI-CD.md`.
