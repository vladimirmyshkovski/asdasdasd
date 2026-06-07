import { Injectable } from '@nestjs/common';
import {
  OrganizationServiceErrorCode,
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
  ListCustomRolesRequest,
  ListCustomRolesResponse,
  Role,
} from '@kvads/proto/src/target/auth/auth.pb';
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
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Name and organization ID are required',
          },
        };
      }

      const permissionsStr = Array.isArray(request.permissions)
        ? request.permissions.join(',')
        : request.permissions ?? '';

      const result = await this.roleDatabaseProvider.createCustomRole({
        name: request.name,
        org_id: request.organizationId,
        permissions: permissionsStr,
      });

      if (result && result.id) {
        const role: Role = {
          id: result.id,
          name: request.name,
          permissions: Array.isArray(request.permissions)
            ? request.permissions
            : [],
        };
        return {
          success: { role },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to create custom role',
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

  async updateCustomRole(
    request: UpdateCustomRoleRequest,
  ): Promise<UpdateCustomRoleResponse> {
    try {
      if (!request.roleId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Role ID is required',
          },
        };
      }

      const permissionsStr = Array.isArray(request.permissions)
        ? request.permissions.join(',')
        : request.permissions ?? '';

      const result = await this.roleDatabaseProvider.updateCustomRoleById({
        role_id: request.roleId,
        permissions: permissionsStr,
      });

      if (result && result.id) {
        return {
          success: {
            role: {
              id: result.id,
              name: request.name ?? '',
              permissions: Array.isArray(request.permissions)
                ? request.permissions
                : [],
            },
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.ROLE_NOT_FOUND,
            message: 'Role not found',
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

  async listCustomRoles(
    request: ListCustomRolesRequest,
  ): Promise<ListCustomRolesResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.roleDatabaseProvider.listCustomRolesByOrgId({
        org_id: request.organizationId,
      });

      const roles: Role[] = result.map((r) => ({
        id: r.id,
        name: r.name,
        permissions: [...r.permissions],
      }));

      return {
        success: { roles },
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
}
