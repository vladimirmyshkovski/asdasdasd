# Database

> **См. также:** `docs/services/SERVICES.md` для обзора всех сервисов, `docs/services/BILLING.md` для планируемой БД `gel-billing`.

## Gel (EdgeDB)

Primary database для всех backend-сервисов. Использует встроенную аутентификацию (`ext::auth`) в auth-service.

### Schema Location

- `apps/backend/auth-service/src/app.interfaces.ts` — генерируется через `@gel/generate interfaces` из схемы Gel
- `apps/backend/cms-service/src/app.interfaces.ts` — аналогично для CMS
- `apps/backend/telegram-service/src/app.interfaces.ts` — для telegram
- `apps/backend/payment-service/src/app.interfaces.ts` — для payment

> **Примечание:** имя файла `app.interfaces.ts` одинаковое во всех сервисах, но **содержимое разное** (генерируется per-service для своего модуля).

### Services Using Gel

| Service | Gel Module | Главные сущности |
|---------|------------|-------------------|
| **auth-service** | `default` (auth) | `Account` (использует `ext::auth::Identity`) |
| **cms-service** | `default` (cms) | `Content`, `MessageContent`, `Plan`, `Publication`, `Order` |
| **telegram-service** | `default` (telegram) | `TelegramApp`, `TelegramBot`, `TelegramChannel`, `TelegramPost`, `TelegramMessage` |
| **payment-service** | `default` (payment) | `PaymentCurrency`, `PaymentAmount`, `PaymentInvoice`, `PaymentOperation` |
| **billing-service** (planned) | `default` (billing) | `BillingPlan`, `OrganizationResourceWallet`, `TransactionLedger`, `Task`, `PaymentInvoice` |

### Authentication

- Все Gel-инстансы используют **`ext::auth`** extension для built-in authentication
- JWT токены для service-to-service коммуникации (через gRPC)

### Multi-Database Strategy

> **Стратегия в развитии:** изначально предполагался один shared Gel-инстанс. Сейчас каждый сервис имеет свой собственный Gel-инстанс (Database-per-Service). На production может быть один shared или multiple — зависит от нагрузки.

В docker-compose (см. `infra/development/docker-compose.yaml`):
- `edgedb` — общий инстанс, но каждый сервис подключается к своей **module/schema** через DSN
- На будущее: `edgedb-auth`, `edgedb-cms`, `edgedb-telegram`, `edgedb-payment`, `edgedb-billing` — отдельные инстансы

---

## Redis

Used for:
- Caching (token cache, resource limits, hot path)
- Bull/BullMQ queue backend (async tasks)
- Distributed locks (если потребуется)

### Services

| Service | Использование |
|---------|---------------|
| **auth-service** | Token cache (TTL-based) |
| **cms-service** | Bull queue для scheduled публикаций |
| **payment-service** | Bull queue для invoice processing; cache для balance queries |
| **billing-service** (planned) | **Hot path** для atomic resource counters (HINCRBY) — см. `docs/services/BILLING.md` |
| **pexels-module** | API response cache |
| **redis health** | Используется всеми сервисами |

---

## Kafka / MQTT / NATS (опционально)

Указаны в `package.json` для `telegram-service`, но **не обязательны** для базовой функциональности. Могут использоваться для event streaming между worker'ами при горизонтальном масштабировании.

> **ВНИМАНИЕ:** В старой версии `docs/DATABASE.md` и `docs/services/TELEGRAM.md` была неверная информация, что telegram-service использует MongoDB. **Это не так.** Telegram использует Gel для всех данных, Kafka/MQTT/NATS опциональны.

---

## Database-per-Service Pattern (для будущего)

Когда billing-service будет создан, он получит **собственный** Gel-инстанс `gel-billing`. Это следует из принципа изоляции:

- **auth-service** — о пользователях и identity ("Кто этот человек?")
- **billing-service** — о деньгах и лимитах ("Сколько осталось ресурсов?")
- **Связь** — по `organization: uuid` (cross-service reference, НЕ foreign key)

Это **классический enterprise-подход**: каждый микросервис владеет своей БД, общение через gRPC/DTO, никаких JOIN между БД.

> **См. также:** `docs/services/BILLING.md` → "Отношения с другими сервисами"

---

## Migrations

- **Schema evolution:** Gel поддерживает миграции через `gel migration create && gel migrate`
- **Где запускать:** в каждом сервисе в `postinstall` hook через `pnpm generate:edgeql`
- **CI/CD:** перед deploy прогонять миграции на staging

---

## Backup Strategy (TODO)

- [ ] Определить RPO/RTO для каждой БД
- [ ] Настроить автоматические бэкапы (например, `pg_dump` для Gel, `RDB` для Redis)
- [ ] Тестировать restore процедуру ежемесячно

---

## Quick Reference

| Задача | Команда |
|--------|---------|
| Сгенерировать TypeScript interfaces | `pnpm --filter @kvads/<service> generate:edgeql` |
| Создать новую миграцию | `pnpm --filter @kvads/<service> generate:migration` |
| Запустить миграцию | `pnpm --filter @kvads/<service> generate:migration` → `gel migrate` |
| Подключиться к БД из CLI | `gel` (или `edgedb` для старого) |
