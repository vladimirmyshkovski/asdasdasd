import { Injectable, Logger } from '@nestjs/common';
import { gelClient } from '../auth/clients';

export type AuditAction =
  | 'TelegramAppCreate'
  | 'TelegramAppDelete'
  | 'TelegramAppSignIn'
  | 'TelegramBotCreate'
  | 'TelegramBotDelete'
  | 'TelegramChannelCreate'
  | 'TelegramChannelDelete'
  | 'TelegramPostCreate'
  | 'TelegramPostDelete'
  | 'TelegramMessageSend';

export interface RecordAuditActionInput {
  actorId?: string;
  actorPlatform?: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  telegramAppId?: string;
  telegramChannelId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Inline EdgeQL — intentionally avoids @gel/generate regen cycle.
 *
 * Telegram-service shape:
 * - actorId/actorPlatform are properties (not links) — telegram-service has no
 *   Account type. Same pattern as CMS AuditLogService.
 * - telegramAppId/telegramChannelId are optional links to Telegram's own types.
 *   Auth-service AuditLogService uses Account + Organization links instead.
 */
const INSERT_AUDIT_LOG_EDGQL = `
  insert default::AuditLogEntry {
    actorId := <optional str>$actorId,
    actorPlatform := <optional str>$actorPlatform,
    action := <default::AuditAction>$action,
    resourceType := <str>$resourceType,
    resourceId := <uuid>$resourceId,
    telegramApp := <default::TelegramApp><uuid>$telegramAppId,
    telegramChannel := <default::TelegramChannel><uuid>$telegramChannelId,
    metadata := <optional json>$metadata,
  }
`;

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  async recordAction(input: RecordAuditActionInput): Promise<void> {
    try {
      await gelClient.querySingle(INSERT_AUDIT_LOG_EDGQL, {
        actorId: input.actorId ?? null,
        actorPlatform: input.actorPlatform ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        telegramAppId: input.telegramAppId ?? null,
        telegramChannelId: input.telegramChannelId ?? null,
        metadata: input.metadata ?? null,
      });
    } catch (error) {
      // Audit failures must NEVER break business logic.
      // Same trade-off as auth-service + cms-service AuditLogService.
      this.logger.error(
        `Failed to record audit action ${input.action} on ${input.resourceType}:${input.resourceId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
