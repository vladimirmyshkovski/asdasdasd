import { Injectable, Logger } from '@nestjs/common';
import { gelClient } from '../common/clients';

export type AuditAction =
  | 'PublicationCreate'
  | 'PublicationUpdate'
  | 'PublicationDelete'
  | 'PublicationRestore'
  | 'PublicationPublish'
  | 'PublicationUnpublish'
  | 'PublicationResend'
  | 'FromTgMessagesToPublication'
  | 'PlanCreate'
  | 'PlanUpdate'
  | 'PlanDelete'
  | 'ContentCreate'
  | 'ContentUpdate'
  | 'ContentDelete';

export interface RecordAuditActionInput {
  actorId?: string;
  actorPlatform?: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  publicationId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Inline EdgeQL — intentionally avoids @gel/generate regen cycle.
 *
 * CMS-specific shape:
 * - actorId/actorPlatform are properties (not links) because CMS has no
 *   Account type. Caller passes a stringified identifier (e.g. 'system:bull',
 *   'telegram:bot123', 'api-gateway:<accountId>').
 * - publicationId is a link to Publication (CMS-specific resource).
 *   Auth-service AuditLogEntry uses Organization link instead.
 */
const INSERT_AUDIT_LOG_EDGQL = `
  insert default::AuditLogEntry {
    actorId := <optional str>$actorId,
    actorPlatform := <optional str>$actorPlatform,
    action := <default::AuditAction>$action,
    resourceType := <str>$resourceType,
    resourceId := <uuid>$resourceId,
    publication := <default::Publication><uuid>$publicationId,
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
        publicationId: input.publicationId ?? null,
        metadata: input.metadata ?? null,
      });
    } catch (error) {
      // Audit failures must NEVER break business logic.
      // CMS Publication mutations are user-facing; failing the request because
      // the audit log couldn't write would be worse than silently losing the
      // audit entry. Same trade-off as auth-service AuditLogService.
      this.logger.error(
        `Failed to record audit action ${input.action} on ${input.resourceType}:${input.resourceId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
