# Task #91: Investigate payment self-loop (F21)

**Status**: Backlog
**Branch**: `91-cms-payment-self-loop-investigation`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

**Known issue:** В `apps/backend/cms-service/src/order/order.service.ts` есть 3 места где `createPaymentOperation({ from, to })` имеет `from === to`:

1. **`createPublicationJoinsOrder`** (lines 293-297):
   ```
   operation = createPaymentOperation({
     from: organizationId,   // владелец канала
     to: organizationId,     // сам себе
   });
   ```

2. **`createPublicationEmojisOrder`** (lines 402-406):
   ```
   operation = createPaymentOperation({
     from: organizationId,
     to: organizationId,
   });
   ```

3. **`createPublicationEmojisOrderExecution`** (lines 487-497):
   ```
   outcomeOperation = createPaymentOperation({
     from: organizationId,   // владелец канала
     to: organizationId,     // сам себе
   });
   incomeOperation = createPaymentOperation({
     from: app.organizationId,  // владелец telegram app
     to: app.organizationId,    // сам себе
   });
   ```

## Open questions (need investigation)

### 1. Payment Service contract
- Как интерпретируется `createPaymentOperation({ from, to, amountId })` в payment-service?
- Это: реальная транзакция (debit + credit)? Или audit-log entry? Или double-entry bookkeeping?
- Может ли `from === to` быть валидным?

### 2. Business model
- Кто платит за реакции/views/joins? Канал? Платформа? Рекламодатель?
- Кто получает fee за выполнение? App owner? Platform?
- Зачем нужны пары `outcome` + `income`?

### 3. Multi-party transactions
- В сценарии C (EmojisOrderExecution) видны 2 стороны: `organizationId` (channel owner) + `app.organizationId` (app owner). Это разные стороны — `from === to` внутри одной стороны не имеет смысла.
- Возможно правильный паттерн:
  ```
  outcomeOperation: { from: channel.org, to: app.org }  // канал платит app
  incomeOperation:  { from: app.org, to: channel.org }  // mirror entry
  ```

## Investigation steps

1. **Read payment-service code** — `apps/backend/payment-service/` (proto + service)
2. **Check billing-service** — `apps/backend/billing-service/` (may have related logic)
3. **Find documentation** — `docs/services/PAYMENT_SERVICE.md`, `docs/services/BILLING_AMOUNT_DESIGN.md` (already mentioned)
4. **Consult product/team** — кто является payer/receiver для каждого типа order?

## Possible outcomes

### Outcome A — Bug
`from === to` — баг. Правильный паттерн: разные стороны (channel.org → app.org).
**Action:** Fix in cms-service, write migration if any historical data is wrong.

### Outcome B — Audit-log entry
`createPaymentOperation` — это просто запись "организация N потратила X на действие Y". `from === to` OK в этом контексте.
**Action:** Document pattern, add code comment explaining semantics.

### Outcome C — Hybrid
Audit-log для одной стороны + реальная транзакция между сторонами. Текущий код — смесь.
**Action:** Разделить на 2 разных API: `recordAuditEntry` + `transferBalance`.

## Out of scope (this task)

- Fixing F21 (depends on investigation outcome)
- Other W4 bugfixes (Task #88)
- Schema changes (Task #85)

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F21)
- Related services: `apps/backend/payment-service/`, `apps/backend/billing-service/`
- Docs: `docs/services/PAYMENT_SERVICE.md`, `docs/services/BILLING_AMOUNT_DESIGN.md`

## Guardrails

- **DO NOT auto-fix** F21 без подтверждения от product/team
- Investigation может занять 1-2 дня (читать proto + services + docs + спрашивать product)
- Если гипотеза Outcome A верна — это серьёзный баг с финансовыми последствиями, нужно отдельно обсуждать с командой
- Если Outcome B — нужно документировать паттерн для будущих разработчиков