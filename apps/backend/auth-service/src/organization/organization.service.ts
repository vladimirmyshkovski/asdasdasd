import { Injectable, Logger } from '@nestjs/common';
import { OrganizationDatabaseProvider } from './db.provider';
import { checkPermission } from '../../edgeql/queries';
import {
  OrganizationServiceErrorCode,
  CreateOrganizationRequest,
  CreateOrganizationResponse,
  GetOrganizationRequest,
  GetOrganizationResponse,
  ListOrganizationsRequest,
  ListOrganizationsResponse,
  UpdateOrganizationRequest,
  UpdateOrganizationResponse,
  DeleteOrganizationRequest,
  DeleteOrganizationResponse,
  CheckPermissionRequest,
  CheckPermissionResponse,
  SoftDeleteOrganizationRequest,
  SoftDeleteOrganizationResponse,
  LeaveOrganizationRequest,
  LeaveOrganizationResponse,
} from '@kvads/proto/target/auth/organization.pb';
import { GelService } from '@kvads/gel-module';
import { PlanProvider } from '../common/planProvider';
import { AuditLogService } from '../audit-log';

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);
  constructor(
    private readonly organizationDatabaseProvider: OrganizationDatabaseProvider,
    private readonly $gel: GelService,
    private readonly planProvider: PlanProvider,
    private readonly auditLog: AuditLogService,
  ) {}

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    try {
      if (!request.name) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization name is required',
          },
        };
      }

      if (!request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Account ID is required',
          },
        };
      }

      const count =
        await this.organizationDatabaseProvider.countOrganizationsByAccount({
          accountId: request.accountId,
        });
      const plan = await this.planProvider.getCurrentPlan({
        id: request.accountId,
      } as never);
      const limit = plan.maxOrganizations;
      if (limit !== null && count >= limit) {
        return {
          error: {
            code: OrganizationServiceErrorCode.QUOTA_EXCEEDED,
            message: `Plan allows maximum ${limit} organization(s)`,
          },
        };
      }

      const result = await this.organizationDatabaseProvider.createOrganization(
        {
          accountId: request.accountId,
          name: request.name,
          description: request.description,
        },
      );

      if (result && result.id) {
        await this.auditLog.recordAction({
          actorId: request.accountId,
          action: 'OrganizationCreate',
          resourceType: 'Organization',
          resourceId: result.id,
          organizationId: result.id,
          metadata: { name: request.name },
        });
        return {
          success: {
            id: result.id,
            name: request.name,
            description: request.description,
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to create organization',
          },
        };
      }
    } catch (error) {
      this.logger.error(
        'createOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getOrganization(
    request: GetOrganizationRequest,
  ): Promise<GetOrganizationResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result =
        await this.organizationDatabaseProvider.getOrganizationById({
          id: request.id,
        });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            name: result.name,
            description: '', // Not available in query result
            createdAt: result.createdAt ? result.createdAt.getTime() : 0,
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.ORG_NOT_FOUND,
            message: 'Organization not found',
          },
        };
      }
    } catch (error) {
      this.logger.error(
        'getOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listOrganizations(
    request: ListOrganizationsRequest,
  ): Promise<ListOrganizationsResponse> {
    try {
      if (!request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Account ID is required',
          },
        };
      }

      const organizations =
        await this.organizationDatabaseProvider.getOrganizationsByAccount({
          accountId: request.accountId,
        });
      const visible = request.organizationId
        ? organizations.filter((org) => org.id === request.organizationId)
        : organizations;
      const sorted = [...visible].sort((left, right) =>
        left.name.localeCompare(right.name),
      );
      return {
        success: {
          organizations: sorted.map((org) => ({
            id: org.id,
            name: org.name,
            description: '', // Not stored in the auth schema
            createdAt: org.createdAt.getTime(),
          })),
          total: sorted.length,
        },
      };
    } catch (error) {
      this.logger.error(
        'listOrganizations failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async updateOrganization(
    request: UpdateOrganizationRequest,
  ): Promise<UpdateOrganizationResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result =
        await this.organizationDatabaseProvider.updateOrganizationById({
          id: request.id,
          name: request.name ?? '',
        });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            name: request.name ?? '',
            description: request.description,
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.ORG_NOT_FOUND,
            message: 'Organization not found',
          },
        };
      }
    } catch (error) {
      this.logger.error(
        'updateOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    try {
      if (
        !request.accountId ||
        !request.organizationId ||
        !request.permission
      ) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Account ID, Organization ID, and permission are required',
          },
        };
      }

      const hasPermission = await checkPermission(this.$gel.client, {
        accountId: request.accountId,
        orgId: request.organizationId,
        permission: request.permission as any,
      });

      return {
        success: {
          hasPermission,
        },
      };
    } catch (error) {
      this.logger.error(
        'checkPermission failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async deleteOrganization(
    request: DeleteOrganizationRequest,
  ): Promise<DeleteOrganizationResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      await this.organizationDatabaseProvider.deleteOrganizationById({
        id: request.id,
      });

      return {
        success: {
          id: request.id,
        },
      };
    } catch (error) {
      this.logger.error(
        'deleteOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async softDeleteOrganization(
    request: SoftDeleteOrganizationRequest,
  ): Promise<SoftDeleteOrganizationResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      await this.organizationDatabaseProvider.softDeleteOrganization({
        organizationId: request.organizationId,
      });

      return {
        success: {
          organizationId: request.organizationId,
          deletedAt: Date.now(),
        },
      };
    } catch (error) {
      this.logger.error(
        'softDeleteOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async leaveOrganization(
    request: LeaveOrganizationRequest,
  ): Promise<LeaveOrganizationResponse> {
    try {
      if (!request.organizationId || !request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID and account ID are required',
          },
        };
      }

      const isOwner = await checkPermission(this.$gel.client, {
        accountId: request.accountId,
        orgId: request.organizationId,
        permission: 'Owner' as never,
      });

      if (isOwner) {
        const otherMembersCount =
          await this.organizationDatabaseProvider.countOtherMembersByOrganization(
            {
              organizationId: request.organizationId,
              accountId: request.accountId,
            },
          );

        if (otherMembersCount > 0) {
          return {
            error: {
              code: OrganizationServiceErrorCode.TRANSFER_REQUIRED,
              message:
                'Owner must transfer ownership before leaving. Use a future transfer RPC.',
            },
          };
        }

        await this.organizationDatabaseProvider.softDeleteOrganization({
          organizationId: request.organizationId,
        });

        return {
          success: {
            organizationId: request.organizationId,
            wasOwner: true,
            organizationDeleted: true,
          },
        };
      }

      await this.organizationDatabaseProvider.leaveOrganization({
        accountId: request.accountId,
        organizationId: request.organizationId,
      });

      return {
        success: {
          organizationId: request.organizationId,
          wasOwner: false,
          organizationDeleted: false,
        },
      };
    } catch (error) {
      this.logger.error(
        'leaveOrganization failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
