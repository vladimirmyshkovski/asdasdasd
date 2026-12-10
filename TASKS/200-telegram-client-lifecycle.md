# Task #200: fix telegram-service MTProto client lifecycle

**Status**: Done — merged in PR #245
**Branch**: `feature/200-telegram-client-lifecycle`
**Source**: port of [`#243`](https://github.com/vladimirmyshkovski/asdasdasd/pull/243)
by @drdrake6 (original task #198, number taken by #242)
**Depends on**: preparation for #199 (auto-import of Telegram publications)

---

## Problem

`TelegramClientProvider` connected an MTProto client and destroyed it 10
seconds later (`TIMEOUT_TIME = 10000`). The timer was a test artifact that
never got a real policy, and it broke the service in three ways:

1. **Connect/disconnect churn.** Every 10 seconds the client of an account
   was destroyed and re-created. Telegram dislikes frequent reconnects and
   may ban the account.
2. **Dead clients.** `destroy()` in grammy sets `_destroyed = true`, clears
   `_eventBuilders` and stops the update loop (`while (!client._destroyed)`),
   while `_loopStarted` stays `true` — so a re-`connect()` on the same
   instance never restarts the loop. The destroyed instance was also kept in
   the pool (`deleteClient` was commented out), so **every** later call used a
   client that could no longer receive updates or run event handlers.
3. **Two pools.** `TelegramClientProvider` was declared in the providers of
   both `TelegramAppModule` and `TelegramChannelModule`. Nest resolves a
   dependency from the module's own providers first, so the service had two
   independent pools — two MTProto connections could be opened for the same
   account/session.

Point 2 is fatal for the push mode (grammy `NewMessage`/`Album` events) that
task #199 needs: a destroyed client never receives updates again.

## Scope

1. `common/provider/client.provider.ts` — new lifecycle:
   - `connect(apiId)` connects once and returns the client, no auto-destroy;
   - `setManualMode(apiId, enabled)` — clients that listen to channels are
     managed by the user, the idle timer never touches them;
   - `disconnect(apiId)` — graceful close, session and handlers survive;
   - `destroyClient(apiId)` — full reset (`destroy()` + removal from the pool),
     the next `getClient()` creates a fresh instance with a live update loop;
   - `invalidateByAppId(appId)` — reset the client of an application, used
     after the MTProto session changed;
   - `onModuleDestroy()` — graceful disconnect of every client on shutdown;
   - idle timeout via `TELEGRAM_CLIENT_IDLE_TIMEOUT_MS`, disabled by default.
2. `common/common.module.ts` — new module owning the pool, so the whole
   process shares exactly one instance.
3. `app/app.module.ts`, `channel/channel.module.ts` — use `CommonModule`
   instead of declaring the provider locally.
4. `app/provider/db.provider.ts` — invalidate the pooled client when the
   MTProto session is written, otherwise the pool keeps a client with the old
   session.
5. Tests — unit coverage of the new lifecycle.

## Acceptance

- [x] `pnpm --filter @kvads/telegram-service test` — green (16 suites)
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service build` — green

## Notes

- `destroy()` does not clear the auth key — it lives in the `StringSession`
  that is persisted in Gel — so recreating the client keeps the session.
- grammy starts the update loop inside `connect()`; the loop only stops on
  `destroy()`, which is why the destroyed instance must leave the pool.
- The idle timeout stays off by default: the client lives until it is turned
  off explicitly, as decided for the listening mode.
- Ported from #243 (base `1c757692c`) onto current `develop`; the original
  commit is `cfb7a4755`. The port also fixes a wiring gap the original PR
  missed: `TelegramAuthModule` declares `TelegramAppDatabaseProvider` itself,
  so without `CommonModule` in its imports the service failed at startup with
  `can't resolve dependencies ... TelegramClientProvider`. Caught by the local
  e2e stack, not by the unit suite.

## Result

Merged in PR #245. The port also fixed the missing `CommonModule` import in
`TelegramAuthModule`; the local e2e stack caught the startup failure
(`can't resolve dependencies … TelegramClientProvider`), and the full suite
went 22/22 suites, 265 passed, 1 skipped.
