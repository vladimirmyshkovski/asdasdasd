# ROADMAP.md

## Purpose
Связь между Obsidian task list и документацией в `docs/`.

**Source of truth:** `/home/vladimirmyshkovski/Документы/Obsidian/Работа/Проект по Telegram (KVADS)/Список задач.md`

---

## Completed ✅

| # | Task | Documentation |
|---|------|---------------|
| 1 | Добавить документацию (`/docs`) | `docs/` |
| 2 | Добавить AGENTS.md | `AGENTS.md`, `docs/AGENT_IMPLEMENTATION_GUIDE.md` |
| 7 | Описать как всё устроено от данных до фронтенда | `docs/ARCHITECTURE.md` |
| 8 | Описать шаблон для внедрения новых моделей | `docs/AGENT_IMPLEMENTATION_GUIDE.md` |

---

## In Progress

| # | Task | Documentation | Notes |
|---|------|---------------|-------|
| 3.2 | Обновить медиум риск пакеты | `docs/DEPENDENCIES.md` | Agent работает параллельно |

---

## Pending — Architecture & Infrastructure

| # | Task | Documentation | Notes |
|---|------|---------------|-------|
| 12 | Доделать `docker-compose.yml` | `docs/INFRASTRUCTURE.md` (TODO) | nginx routing, gRPC, healthchecks |
| 17 | Описать kubernetes для production | `docs/INFRASTRUCTURE.md` (TODO) | |
| 22 | Loki + Grafana + Prometheus | `docs/INFRASTRUCTURE.md` (TODO) | Future Work, no OpenTelemetry yet |

---

## Pending — Refactoring

| # | Task | Documentation | Notes |
|---|------|---------------|-------|
| 9.2 | Переписать старые связи с account на organization | `docs/services/AUTH.md` (TODO) | |
| 14 | Подготовить dev сервер на docker-compose | `docs/INFRASTRUCTURE.md` (TODO) | |
| 15 | EdgeDB в docker-compose | `docs/INFRASTRUCTURE.md` (TODO) | |
| 27 | Наладить CI/CD | `docs/INFRASTRUCTURE.md` (TODO) | |

---

## Planned Documentation Structure

```
docs/
├── ARCHITECTURE.md              # Central overview (TBD → rename from current)
├── DATA_FLOW_ARCHITECTURE.md   # Current ARCHITECTURE.md content
├── INFRASTRUCTURE.md           # Networks, docker-compose, logs, metrics (TODO)
└── AGENT_IMPLEMENTATION_GUIDE.md
```

### AGENTS.md Updates Needed
Add to AGENTS.md workflow rules:
- Task по модели/полю → `docs/DATA_FLOW_ARCHITECTURE.md` + `docs/AGENT_IMPLEMENTATION_GUIDE.md`
- Task по инфраструктуре → `docs/INFRASTRUCTURE.md` (TODO)

---

## Root docker-compose.yaml
**File:** `docker-compose.yaml` (root, 42 lines) — **OUTDATED**, needs deletion.
- Has `cms-gateway` which no longer exists
- Has `redis` + `edgedb` (redundant with `infra/development/docker-compose.yaml`)

**Action:** Delete root `docker-compose.yaml`

---

## Notes
- Используем `.sisyphus/drafts/` для черновиков, `.sisyphus/plans/` для активных планов
- `boulder.json` не используем пока другие агенты работают параллельно
- Future: Loki + Grafana + Prometheus, OpenTelemetry (пока не внедряем)