import { Injectable } from '@nestjs/common';
import { OrganizationDatabaseProvider } from './db.provider';
import { checkPermission } from '@edgeql/queries';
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
} from '@kvads/proto/src/target/auth/organization.pb';
import { GelService } from '@kvads/gel-module';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly organizationDatabaseProvider: OrganizationDatabaseProvider,
    private readonly $gel: GelService,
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

      const result = await this.organizationDatabaseProvider.createOrganization(
        {
          account_id: request.accountId,
          name: request.name,
          description: request.description,
        },
      );

      if (result && result.id) {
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
    } catch {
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
            createdAt: result.created_at ? result.created_at.getTime() : 0,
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
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listOrganizations(
    _request: ListOrganizationsRequest,
  ): Promise<ListOrganizationsResponse> {
    try {
      // listOrganizations doesn't have account_id in proto - would need context
      return {
        success: {
          organizations: [],
          total: 0,
        },
      };
    } catch {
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
    } catch {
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
        account_id: request.accountId,
        org_id: request.organizationId,
        permission: request.permission as any,
      });

      return {
        success: {
          hasPermission,
        },
      };
    } catch {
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

      const result =
        await this.organizationDatabaseProvider.deleteOrganizationById({
          id: request.id,
        });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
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
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
