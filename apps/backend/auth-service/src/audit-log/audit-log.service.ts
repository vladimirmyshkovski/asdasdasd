import { Injectable, Logger } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import { getInternalContext } from '../common/interceptors/internal-context.context';

export type AuditAction =
  | 'OrganizationCreate'
  | 'OrganizationUpdate'
  | 'OrganizationDelete'
  | 'MemberInvite'
  | 'MemberJoin'
  | 'MemberRemove'
  | 'MemberRoleChange'
  | 'InvitationCreate'
  | 'InvitationAccept'
  | 'InvitationRevoke'
  | 'ApiKeyCreate'
  | 'ApiKeyRevoke';

export interface RecordAuditActionInput {
  /** Defaults to the account signed by the gateway in the internal context. */
  actorId?: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  organizationId?: string;
  metadata?: Record<string, unknown>;
}

const INSERT_AUDIT_LOG_EDGQL = `
  insert auth::AuditLogEntry {
    actor := <auth::Account><uuid>$actorId,
    action := <auth::AuditAction>$action,
    resourceType := <str>$resourceType,
    resourceId := <uuid>$resourceId,
    organization := (select auth::Organization filter .id = <uuid>$organizationId),
    metadata := <optional json>$metadata,
  }
`;

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly $gel: GelService) {}

  async recordAction(input: RecordAuditActionInput): Promise<void> {
    try {
      const actorId = input.actorId ?? getInternalContext()?.accountId;
      if (!actorId) {
        this.logger.warn(
          `Skipping audit log: no actor for ${input.action} on ${input.resourceType}:${input.resourceId}`,
        );
        return;
      }
      if (!input.organizationId) {
        this.logger.warn(
          `Skipping audit log: organizationId required for ${input.action} on ${input.resourceType}:${input.resourceId}`,
        );
        return;
      }
      await this.$gel.client.querySingle(INSERT_AUDIT_LOG_EDGQL, {
        actorId,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        organizationId: input.organizationId,
        metadata: input.metadata ?? null,
      });
    } catch (error) {
      this.logger.error(
        `Failed to record audit action ${input.action} on ${input.resourceType}:${input.resourceId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
