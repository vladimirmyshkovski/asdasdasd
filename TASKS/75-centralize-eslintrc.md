# Task #75: Централизовать ESLint конфиги

**Status**: Backlog
**Branch**: `75-centralize-eslintrc`

**Зависимости**:
- ⚠️ **Блокируется TASKS/76** (auth-service EdgeQL snake_case → camelCase). До завершения #76 нельзя включить `naming-convention` в auth-service — сломаем CI.

---

## Description

Сейчас в проекте 21 независимый `.eslintrc.js`/`.eslintrc.cjs` с дублирующимся boilerplate (~50 строк каждый). Нужно создать корневой `.eslintrc.js` с общими правилами и унаследовать его во всех пакетах через `extends`.

Также сейчас `@typescript-eslint/naming-convention` вручную включён/выключен в каждом пакете. После централизации это станет одним `rules` блоком с `overrides` для пакетов, где snake-case оправдан (внешние API: pexels, tgstat, yandex-kassa, logger-elasticsearch).

### Дополнительно

В ходе централизации нужно зафиксировать актуальный список пакетов, где naming-convention активен:
- **ON** (чистый TypeScript): payment-service, publications, content-parser, proto, common-module, gel-module, minio-client-module, novu-module, posthog-module, sentry-module
- **OFF** (snake_case от внешних API): pexels-module, tgstat-module, yandex-kassa-module, logger-module, libs/gql
- **Нужно исследовать перед включением** (могут иметь snake_case от LLM-генерации, как в auth-service): auth-service, api-gateway, billing-service, cms-service, telegram-service

## Decision tree для каждого пакета

Перед включением `naming-convention` в любом пакете применить:

```
1. Запустить `pnpm --filter <pkg> lint` С rule включённой (временно)
   ↓
   ├─ 0 errors → OK, package в категории ON
   └─ N errors → перейти к шагу 2
2. Каждый error проверить:
   ├─ snake_case пришёл из внешнего API (Pexels, Telegram, Yandex Kassa, etc.)
   │  → OFF в этом пакете (добавить в overrides)
   └─ snake_case в собственном коде (включая EdgeQL call-sites, см. TASKS/76)
      → СНАЧАЛА починить код (отдельная задача), ПОТОМ включить rule
```

## Draft Plan

1. **Pre-flight:** `git status --porcelain` — clean tree. Создать ветку `75-centralize-eslintrc` от develop. `pnpm install`.

2. **Investigation-фаза (КЛЮЧЕВОЙ ШАГ):** для каждого из 5 пакетов с пометкой «нужно исследовать» (auth-service, api-gateway, billing-service, cms-service, telegram-service):
   - Временно включить `naming-convention` через `--rules '{...}'` в CLI
   - Запустить `pnpm --filter <pkg> lint`, собрать ошибки
   - Классифицировать каждую ошибку: external API vs own code
   - external API → записать в таблицу `overrides` (выключить для пакета)
   - own code → создать отдельную задачу TASKS/{N}-fix-{pkg}-snake-case.md (по образцу TASKS/76)
   - **auth-service** уже имеет TASKS/76 — дождаться её завершения, потом переходить к шагу 3

3. **Создать корневой `eslintrc.base.js`** с общими правилами (parser, plugins, extends, rules).

4. **В каждом пакете** заменить standalone config на `extends: ['../../eslintrc.base.js']` + package-specific overrides.

5. **Обновить `overrides` в базовом конфиге** под результаты investigation-фазы.

6. Удалить дублирующиеся секции из 21 конфига.

7. **`pnpm lint` — 0 errors** (включая те пакеты, где были внешние API snake_case — там rule выключен через overrides).

8. **Коммит:** `chore(lint): #75 centralize ESLint configs + add naming-convention overrides`.

9. **PR → develop.** CI должен пройти.

## Notes

- **Зависимость от #76** — auth-service ждёт фикса snake_case. Для остальных 4 пакетов investigation может показать, что им тоже нужны аналогичные задачи.
- `root: true` в каждом пакете останется (чтобы eslint не всплывал выше в монорепе).
- Некоторые пакеты могут иметь уникальные правила (например, `'@typescript-eslint/no-namespace': 'off'` только в proto).
- После централизации: изменить правило в одном месте → применяется везде.
- Если investigation находит пакет с LLM-сгенерированным snake_case (помимо auth-service), это НЕ блокирует #75 — просто создаём отдельную задачу и оставляем naming-convention выключенным в этом пакете до завершения той задачи.
