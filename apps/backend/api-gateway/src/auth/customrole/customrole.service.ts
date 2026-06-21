import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { getLogger } from '@kvads/common-module';
import {
  CreateCustomRoleResponse,
  CustomRoleServiceClient,
  CustomRoleServiceErrorCode,
  DeleteCustomRoleResponse,
  GetCustomRoleResponse,
  ListCustomRolesByOrgIdResponse,
  UpdateCustomRoleResponse,
} from '@proto/auth/customrole.pb';

const _logger = getLogger('CustomRoleService');

function getCustomRoleServiceError(error: {
  code: CustomRoleServiceErrorCode;
  message?: string;
}): Error {
  const messages: Record<number, string> = {
    [CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT]: 'Invalid argument',
    [CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND]: 'Role not found',
    [CustomRoleServiceErrorCode.ROLE_FORBIDDEN]: 'Permission denied',
    [CustomRoleServiceErrorCode.ROLE_ALREADY_EXISTS]: 'Role already exists',
    [CustomRoleServiceErrorCode.ROLE_INTERNAL]: 'Internal error',
    [CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED]: 'Unrecognized error',
  };

  const message = error.message || messages[error.code] || 'Unknown error';
  return new Error(message);
}

@Injectable()
export class CustomRoleService implements OnModuleInit {
  private customRoleService: CustomRoleServiceClient;
  private readonly logger = getLogger('CustomRoleService');

  constructor(
    @Inject('CustomRoleService') private customRoleClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.customRoleService =
      this.customRoleClient.getService<CustomRoleServiceClient>(
        'CustomRoleService',
      );
  }

  async createCustomRole(
    organizationId: string,
    name: string,
    permissions: string[],
  ): Promise<CreateCustomRoleResponse> {
    try {
      const response = this.customRoleService.createCustomRole({
        organizationId,
        name,
        permissions,
      });
      const result = (await firstValueFrom(
        response,
      )) as CreateCustomRoleResponse;
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getCustomRoleServiceError(result.error);
      }
      throw getCustomRoleServiceError({
        code: CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createCustomRole', error);
      throw error;
    }
  }

  async getCustomRole(id: string): Promise<GetCustomRoleResponse> {
    try {
      const response = this.customRoleService.getCustomRole({ id });
      const result = (await firstValueFrom(response)) as GetCustomRoleResponse;
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getCustomRoleServiceError(result.error);
      }
      throw getCustomRoleServiceError({
        code: CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getCustomRole', error);
      throw error;
    }
  }

  async listCustomRolesByOrgId(
    organizationId: string,
  ): Promise<ListCustomRolesByOrgIdResponse> {
    try {
      const response = this.customRoleService.listCustomRolesByOrgId({
        organizationId,
      });
      const result = (await firstValueFrom(
        response,
      )) as ListCustomRolesByOrgIdResponse;
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getCustomRoleServiceError(result.error);
      }
      throw getCustomRoleServiceError({
        code: CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listCustomRolesByOrgId', error);
      throw error;
    }
  }

  async updateCustomRole(
    id: string,
    name: string,
    permissions?: string[],
  ): Promise<UpdateCustomRoleResponse> {
    try {
      const response = this.customRoleService.updateCustomRole({
        id,
        name,
        permissions: permissions ?? [],
      });
      const result = (await firstValueFrom(
        response,
      )) as UpdateCustomRoleResponse;
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getCustomRoleServiceError(result.error);
      }
      throw getCustomRoleServiceError({
        code: CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in updateCustomRole', error);
      throw error;
    }
  }

  async deleteCustomRole(id: string): Promise<DeleteCustomRoleResponse> {
    try {
      const response = this.customRoleService.deleteCustomRole({
        id,
      });
      const result = (await firstValueFrom(
        response,
      )) as DeleteCustomRoleResponse;
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getCustomRoleServiceError(result.error);
      }
      throw getCustomRoleServiceError({
        code: CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in deleteCustomRole', error);
      throw error;
    }
  }
}
