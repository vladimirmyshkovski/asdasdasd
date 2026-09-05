import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key for the @TelegramProxy() decorator.
 *
 * Decision #1 (docs/telegram/ARCHITECTURE_CONCERNS.md) — endpoints are
 * classified as either `proxy` (call live Telegram API via MTProto or
 * Bot) or `own` (only our DB). This decorator marks methods that fall
 * into the `proxy` category.
 *
 * Read by:
 *   - Interceptors (e.g. logging with different severity, distinct metrics)
 *   - Filters (different auth/session guards)
 *   - Documentation tooling (auto-generate proxy endpoint catalog)
 *
 * Not read by NestJS routing — purely metadata.
 */
export const TELEGRAM_PROXY_KEY = 'telegram:proxy';

/**
 * Mark a gRPC method as a Telegram-proxy endpoint.
 *
 * Apply at the method level (works alongside the class-level
 * `TelegramXxxServiceControllerMethods()` decorator that registers all
 * RPCs from the generated proto).
 *
 * @example
 * ```ts
 * @Controller()
 * @TelegramChannelServiceControllerMethods()
 * export class TelegramChannelController {
 *
 *   @TelegramProxy()
 *   async sendMessageInChannelByChannelId(request, ...) { ... }
 *
 *   async getTelegramChannelById(request, ...) { ... }  // no marker — own DB
 * }
 * ```
 */
export const TelegramProxy = (): MethodDecorator =>
  SetMetadata(TELEGRAM_PROXY_KEY, true);
