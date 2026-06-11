import { Injectable } from '@nestjs/common';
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
} from '@kvads/proto/src/target/auth/customrole.pb';
import { RoleDatabaseProvider } from './db.provider';

@Injectable()
export class RoleService {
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
        org_id: request.organizationId,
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
    } catch {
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

      const roles = await this.roleDatabaseProvider.listCustomRolesByOrgId({
        org_id: request.id,
      });

      const role = roles.find((r) => r.id === request.id);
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
          organizationId: request.id,
          name: role.name,
          permissions: [...role.permissions],
        },
      };
    } catch {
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
        org_id: request.organizationId,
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
    } catch {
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
      if (!request.id) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role ID is required',
          },
        };
      }

      const permissionsStr = Array.isArray(request.permissions)
        ? request.permissions.join(',')
        : (request.permissions ?? '');

      const result = await this.roleDatabaseProvider.updateCustomRoleById({
        role_id: request.id,
        permissions: permissionsStr,
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            organizationId: '',
            name: request.name ?? '',
            permissions: Array.isArray(request.permissions)
              ? request.permissions
              : [],
          },
        };
      } else {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
            message: 'Role not found',
          },
        };
      }
    } catch {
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
      if (!request.id) {
        return {
          error: {
            code: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
            message: 'Role ID is required',
          },
        };
      }

      return {
        success: {
          id: request.id,
        },
      };
    } catch {
      return {
        error: {
          code: CustomRoleServiceErrorCode.ROLE_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
