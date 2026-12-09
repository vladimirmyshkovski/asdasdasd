import { Injectable, Logger } from '@nestjs/common';
import {
  CustomRoleServiceErrorCode,
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  GetCustomRoleRequest,
  GetCustomRoleResponse,
  ListCustomRolesByOrgIdRequest,
  ListCustomRolesByOrgIdResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
  DeleteCustomRoleRequest,
  DeleteCustomRoleResponse,
} from '@kvads/proto/target/auth/customrole.pb';
import { RoleDatabaseProvider } from './db.provider';

@Injectable()
export class RoleService {
  private readonly logger = new Logger(RoleService.name);
  constructor(private readonly roleDatabaseProvider: RoleDatabaseProvider) {}

  async createCustomRole(
    request: CreateCustomRoleRequest,
  ): Promise<CreateCustomRoleResponse> {
    try {
      if (!request.name || !request.organizationId) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Name and organization ID are required',
          },
        };
      }

      const permissionsStr = Array.isArray(request.permissions)
        ? request.permissions.join(',')
        : (request.permissions ?? '');

      const result = await this.roleDatabaseProvider.createCustomRole({
        name: request.name,
        orgId: request.organizationId,
        permissions: permissionsStr,
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            organizationId: request.organizationId,
            name: request.name,
            permissions: Array.isArray(request.permissions)
              ? request.permissions
              : [],
          },
        };
      } else {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
            message: 'Failed to create custom role',
          },
        };
      }
    } catch (error) {
      this.logger.error(
        'createCustomRole failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getCustomRole(
    request: GetCustomRoleRequest,
  ): Promise<GetCustomRoleResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role ID is required',
          },
        };
      }

      const role = await this.roleDatabaseProvider.getCustomRoleById(
        request.id,
      );
      if (!role) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
            message: 'Role not found',
          },
        };
      }

      return {
        success: {
          id: role.id,
          organizationId: role.organization?.id ?? '',
          name: role.name,
          permissions: [...role.permissions],
        },
      };
    } catch (error) {
      this.logger.error(
        'getCustomRole failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listCustomRolesByOrgId(
    request: ListCustomRolesByOrgIdRequest,
  ): Promise<ListCustomRolesByOrgIdResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.roleDatabaseProvider.listCustomRolesByOrgId({
        orgId: request.organizationId,
      });

      const customRoles = result.map((r) => ({
        id: r.id,
        organizationId: request.organizationId,
        name: r.name,
        permissions: [...r.permissions],
      }));

      return {
        success: {
          customRoles,
          total: customRoles.length,
        },
      };
    } catch (error) {
      this.logger.error(
        'listCustomRolesByOrgId failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async updateCustomRole(
    request: UpdateCustomRoleRequest,
  ): Promise<UpdateCustomRoleResponse> {
    try {
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role ID and organization ID are required',
          },
        };
      }

      const permissionsStr = Array.isArray(request.permissions)
        ? request.permissions.join(',')
        : (request.permissions ?? '');

      const result = await this.roleDatabaseProvider.updateCustomRole({
        roleId: request.id,
        orgId: request.organizationId,
        // Empty name/permissions mean "leave unchanged".
        name: request.name ?? '',
        permissions: permissionsStr,
      });

      if (!result) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
            message: 'Role not found',
          },
        };
      }

      return {
        success: {
          id: result.id,
          organizationId: result.organization.id,
          name: result.name,
          permissions: [...result.permissions],
        },
      };
    } catch (error) {
      this.logger.error(
        'updateCustomRole failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async deleteCustomRole(
    request: DeleteCustomRoleRequest,
  ): Promise<DeleteCustomRoleResponse> {
    try {
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role ID and organization ID are required',
          },
        };
      }

      // Member.role and Invitation.role restrict deletion of the target.
      const inUse = await this.roleDatabaseProvider.isCustomRoleInUse(
        request.id,
      );
      if (inUse) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role is assigned to members or invitations',
          },
        };
      }

      const result = await this.roleDatabaseProvider.deleteCustomRole({
        roleId: request.id,
        orgId: request.organizationId,
      });

      if (!result) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
            message: 'Role not found',
          },
        };
      }

      return {
        success: {
          id: result.id,
        },
      };
    } catch (error) {
      this.logger.error(
        'deleteCustomRole failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
