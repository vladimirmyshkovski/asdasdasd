# Task #84: CMS Service audit + refactoring plan

**Status**: Backlog
**Branch**: `84-cms-service-refactoring` (будет создан когда возьмём в работу)

---

## Description

Глубокий аудит `apps/backend/cms-service` показал 23 структурных проблем на трёх уровнях: ESDL-схема, сервисы (publication/order/plan/content), консьюмеры и провайдеры. Сервис спроектирован вокруг Telegram и не имеет абстракций для будущих платформ (YouTube запланирован). Часть кода мёртвая (write-only `PublicationJob`, заглушки `update`/`unpublish`/`PlanConsumer`/`OrderConsumer`), часть — incomplete (cache-first `ContentCacheProvider` зарегистрирован, но не используется), часть — leaky (`telegramAppId` в схеме, hardcoded Telegram URL, `'UNRECOGNISED'`-ошибки, default на захардкоженный UUID).

**Корень проблем:** cms-service развивался итеративно, без выделения платформенной абстракции. Теперь для добавления YouTube потребуется не эволюция, а рефакторинг.

**Цель задачи:** зафиксировать все находки в одном месте (этот файл + отчёт), согласовать архитектурные решения (Channel ownership, PublicationJob семантика, multi-platform enum), и подготовить план рефакторинга для последующей реализации.

**Результат:** отчёт `.omo/plans/cms-service-audit.md` (23 findings + refactoring plan с волнами), обновлённый `INDEX.md`, конвенция аннотаций в ESDL. Без изменений кода в этой задаче — только отчёт.

## Plan

См. `.omo/plans/cms-service-audit.md` — полный отчёт + high-level refactoring plan.

### Скоуп этой задачи (отчёт, без реализации)

- [ ] **W0.** Подготовить `.omo/plans/cms-service-audit.md` с 23 находками (уже сделано в черновике `.omo/drafts/cms-service-audit.md`)
- [ ] **W0.** Зафиксировать архитектурные решения (Q2 = hybrid Channel, Q3 = durable queue, Q4 = `Platform = <Telegram, YouTube>`)
- [ ] **W0.** High-level refactoring plan — разбить на 4-5 волн по зависимостям
- [ ] **W0.** Добавить ссылку на задачу в `TASKS/INDEX.md` (Backlog)
- [ ] **W0.** Презентовать отчёт пользователю, получить approve на refactoring plan

### Что будет в следующих задачах (НЕ здесь)

- [ ] **W1.** Schema refactor: `Platform = <Telegram, YouTube>`, добавить `Channel { platform, platformChannelId }`, заменить `telegramAppId` → платформо-агностичный `actor { platform, actorId }` в `PublicationActionOrderExecution` (где `actorId` = `telegramAppId` для TG, `youtubeAccountId` для YT), добавить аннотации (`title`, `description`) к критичным типам, миграция
- [ ] **W2.** Service refactor: разбить `PublicationService` (689 строк) и `OrderService` (673 строки) на меньшие сервисы, вынести `fromTgMessagesToPublication` в отдельный `PublicationImporter`/admin-tool, **реализовать или отключить** `ContentCacheProvider` (не удалять — это planned cache-first слой, в нём `createContent` — пустая заглушка, `getContentById`/`updateContentById` игнорируют `cacheManager`)
- [ ] **W3.** Queue refactor: сделать `PublicationJob` источником истины (read+write), восстанавливать задачи при рестарте, реализовать недостающие хендлеры в `PlanConsumer`/`OrderConsumer`/`PublicationConsumer.update`+`.unpublish`, либо удалить мёртвые очереди
- [ ] **W4.** Cross-cutting: убрать Telegram-coupling в URL/helper, перенести `Content.raw` парсинг в `libs/content-parser` (валидация формы), исправить баг логгера в `ContentService` (F17), опечатки (`'UNRECOGNISED'`, `'Not enought balance'`), добавить недостающие тесты для payment-op
- [ ] **W5.** API Gateway: добавить GraphQL-склейку данных каналов (cms-owned `Channel` → RPC в `telegram-service`/`youtube-service` для метаданных)

### Конвенции, которые нужно зафиксировать

1. **Аннотации в ESDL** — добавлять `annotation title := '...'; annotation description := '...';` к сущностям с неочевидной семантикой. `#` комментарии — для cross-cutting concerns (например, «Channel хранит только идентификацию, метаданные в platform-service»). Не аннотировать очевидное (`createdAt`).

2. **Platform enum** — при добавлении новой платформы: (1) добавить константу в `Platform`, (2) создать platform-service, (3) обновить routing в API Gateway.

3. **Channel ownership** — cms-service хранит `Channel { platform, platformChannelId }`. Метаданные канала (username, follower count) — в platform-service. Склейка для UI — на уровне API Gateway через RPC.

4. **PublicationJob ownership** — БД = источник истины для очереди. Bull = runtime-диспетчер. При рестарте — восстановление из `PublicationJob WHERE status = 'Pending' AND scheduledAt <= now()`.

### Guardrails

- Не менять proto других сервисов в этой задаче (только отчёт)
- Не делать breaking changes в публичных GraphQL/RPC без согласования
- Не удалять `telegramAppId` сразу — deprecate + переходный период
- Все 23 finding'а должны попасть в refactoring plan (можно объединять, но не игнорировать)

### Commits

Эта задача (отчёт):
1. `docs(cms-service): #84 add audit report + refactoring plan`

Следующие задачи (реализация) — по одной на каждую волну W1-W5.

## Notes

- **Q1** (объём): пользователь выбрал «только отчёт + план рефакторинга» — реализация в отдельных задачах.
- **Q2** (Channel): hybrid — cms владеет минимумом, platform-service владеет данными, склейка на API Gateway.
- **Q3** (PublicationJob): durable queue — БД = source of truth, Bull = runtime dispatcher.
- **Q4** (multi-platform): `Platform = <Telegram, YouTube>` сразу — YouTube = enum-value для compile-time enforcement.
- **F7 уточнение**: `Content.raw: json` — для валидации формы использовать `libs/content-parser` (он для этого создавался).
- **Аннотации**: добавлены в план как **D6 (Schema documentation)** — задача в W1.
- Черновик отчёта: `.omo/drafts/cms-service-audit.md` (23 findings + 4 owner-decisions resolved).
- План: `.omo/plans/cms-service-audit.md` (после approve станет основой для W1-W5).
- Связь с YouTube Service: задача #84 (Backlog) — создание youtube-service. W5 в рефакторинге cms подготовит API Gateway к этому.
- Связь с Telephony Service (#45), Network Service (#46), Media Service (#47), Trust Service (#54) — они тоже добавят платформенные абстракции, но к cms-service не относятся.