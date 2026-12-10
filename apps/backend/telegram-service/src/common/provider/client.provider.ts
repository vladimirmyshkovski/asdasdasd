import { TelegramClient } from 'telegram';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { GetClientInputDto } from '../dto';
import { StringSession } from 'telegram/sessions/StringSession';
import { SchedulerRegistry } from '@nestjs/schedule';

/**
 * Пул MTProto-клиентов telegram-service — по одному клиенту на TelegramApp
 * (ключ пула — `apiId`).
 *
 * ## Lifecycle
 *
 * Клиент подключается ОДИН раз и остаётся подключённым, пока его явно не
 * выключат. Прежний 10-секундный auto-destroy (`TIMEOUT_TIME`) был тестовым
 * артефактом и давал две проблемы:
 *
 * 1. Постоянные connect/disconnect циклы (каждые 10 с на аккаунт) — Telegram
 *    такое не любит и может забанить аккаунт.
 * 2. `destroy()` в grammy ставит `_destroyed = true`, обнуляет `_eventBuilders`
 *    и убивает update-луп (`while (!client._destroyed)`), при этом `_loopStarted`
 *    остаётся `true`, поэтому повторный `connect()` **не перезапускает луп**.
 *    Инстанс при этом оставался в `clients` (удаление было закомментировано),
 *    т.е. все последующие вызовы работали с «мёртвым» клиентом: без updates
 *    и без хендлеров. Для pull-RPC это незаметно, для push-режима — фатально.
 *
 * Теперь:
 * - `connect()` — подключает, если не подключён, и продлевает idle-таймер;
 * - `setManualMode()` — клиент под ручным управлением (слушает каналы):
 *   idle-таймер его не выключит, решение принимает пользователь;
 * - `disconnect()` — мягкое отключение (сессия и хендлеры сохраняются);
 * - `destroyClient()` — полный сброс: `destroy()` + удаление инстанса из пула,
 *   следующий `getClient()` создаёт свежий клиент с живым update-лупом;
 * - `invalidateByAppId()` — сброс клиента приложения (например, после
 *   обновления MTProto-сессии), чтобы он подхватил новую сессию из БД.
 *
 * Idle-таймаут (`TELEGRAM_CLIENT_IDLE_TIMEOUT_MS`) по умолчанию выключен (0) —
 * клиент живёт, пока его не выключат явно.
 */
@Injectable()
export class TelegramClientProvider implements OnModuleDestroy {
  constructor(private readonly schedulerRegistry: SchedulerRegistry) {}

  private clients: Map<number, TelegramClient> = new Map<
    number,
    TelegramClient
  >();
  /** apiId -> appId: чтобы инвалидировать клиент по id приложения. */
  private appIds: Map<number, string> = new Map<number, string>();
  /** apiId клиентов под ручным управлением. */
  private manual: Set<number> = new Set<number>();

  /**
   * Idle-таймаут для клиентов без ручного управления. 0 = не отключать.
   */
  public static readonly IDLE_TIMEOUT_TIME = Number(
    process.env.TELEGRAM_CLIENT_IDLE_TIMEOUT_MS ?? 0,
  );

  /**
   * Подключает клиента (если ещё не подключён) и возвращает его.
   * Вызывать нужно после `getClient()` — id клиента известен по apiId.
   */
  async connect(apiId: number): Promise<TelegramClient> {
    const client = this.getWithoutCreatingClient(apiId);
    if (!client.connected) {
      await client.connect();
    }
    this.touch(apiId);
    return client;
  }

  /**
   * Режим ручного управления: клиент не будет отключён idle-таймером.
   * Для клиентов, которые слушают каналы — решение принимает пользователь.
   */
  setManualMode(apiId: number, enabled: boolean): void {
    if (enabled) {
      this.manual.add(apiId);
      this.clearIdleTimer(apiId);
    } else {
      this.manual.delete(apiId);
    }
  }

  isManualMode(apiId: number): boolean {
    return this.manual.has(apiId);
  }

  isConnected(apiId: number): boolean {
    return this.clients.get(apiId)?.connected ?? false;
  }

  /**
   * Мягкое отключение: соединение закрывается, сессия и хендлеры сохраняются.
   * Клиент остаётся в пуле и может быть подключён снова через `connect()`.
   */
  async disconnect(apiId: number): Promise<void> {
    const client = this.clients.get(apiId);
    if (!client) return;
    this.clearIdleTimer(apiId);
    if (client.connected) {
      await client.disconnect();
    }
  }

  /**
   * Полный сброс клиента: `destroy()` + удаление инстанса из пула.
   * Следующий `getClient()` создаст новый инстанс с живым update-лупом
   * (auth key берётся из сессии, сохранённой в БД).
   */
  async destroyClient(apiId: number): Promise<void> {
    const client = this.clients.get(apiId);
    this.clearIdleTimer(apiId);
    this.manual.delete(apiId);
    this.appIds.delete(apiId);
    if (!client) return;
    this.clients.delete(apiId);
    if (client.connected) {
      await client.destroy();
    }
  }

  /**
   * Сброс клиента приложения — например, после обновления MTProto-сессии:
   * иначе пул продолжит использовать клиент со старой сессией.
   */
  async invalidateByAppId(appId: string): Promise<void> {
    const apiId = this.findApiIdByAppId(appId);
    if (apiId === undefined) return;
    await this.destroyClient(apiId);
  }

  /**
   * Одноразовый сброс клиента с пересозданием на следующем `getClient()`.
   * Сессия при этом берётся из БД заново (вызывающий код её передаёт).
   */
  async invalidate(apiId: number): Promise<void> {
    await this.destroyClient(apiId);
  }

  async onModuleDestroy(): Promise<void> {
    const apiIds = [...this.clients.keys()];
    await Promise.all(
      apiIds.map(async (apiId) => {
        this.clearIdleTimer(apiId);
        const client = this.clients.get(apiId);
        if (client?.connected) {
          await client.disconnect();
        }
      }),
    );
    this.clients.clear();
    this.appIds.clear();
    this.manual.clear();
  }

  getClient({
    stringSession,
    apiId,
    apiHash,
    options,
    appId,
  }: GetClientInputDto): TelegramClient {
    const client = this.clients.get(apiId);
    if (!client) {
      const created = new TelegramClient(
        new StringSession(stringSession),
        apiId,
        apiHash,
        options,
      );
      this.clients.set(apiId, created);
      if (appId) {
        this.appIds.set(apiId, appId);
      }
      return created;
    }

    // Сессия могла обновиться в БД — клиент надо пересоздать.
    if (appId) {
      this.appIds.set(apiId, appId);
    }

    return client;
  }

  private findApiIdByAppId(appId: string): number | undefined {
    for (const [apiId, id] of this.appIds.entries()) {
      if (id === appId) return apiId;
    }
    return undefined;
  }

  private getWithoutCreatingClient(apiId: number): TelegramClient {
    const client = this.clients.get(apiId);
    if (!client) {
      throw new Error(`client with apiId: ${apiId} is not exists`);
    }
    return client;
  }

  /**
   * Продлевает idle-таймер клиента. Для клиентов под ручным управлением и
   * при выключенном таймауте — ничего не делает.
   */
  private touch(apiId: number): void {
    if (this.manual.has(apiId)) return;
    if (TelegramClientProvider.IDLE_TIMEOUT_TIME <= 0) return;
    this.clearIdleTimer(apiId);
    this.schedulerRegistry.addTimeout(apiId.toString(), this.getTimeout(apiId));
  }

  private getTimeout(apiId: number) {
    return setTimeout(async () => {
      await this.destroyClient(apiId);
    }, TelegramClientProvider.IDLE_TIMEOUT_TIME);
  }

  private clearIdleTimer(apiId: number): void {
    const name = apiId.toString();
    if (!this.schedulerRegistry.doesExist('timeout', name)) return;
    this.schedulerRegistry.deleteTimeout(name);
  }
}
