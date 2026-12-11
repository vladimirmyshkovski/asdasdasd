import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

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
import { parseGRPCResponse } from '../../common/helpers';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

function getCustomRoleServiceError(error: {
  code: CustomRoleServiceErrorCode;
  message?: string;
}): never {
  switch (error.code) {
    case CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT:
      throw new BadRequestException(error.message || 'Invalid argument');
    case CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND:
      throw new NotFoundException(error.message || 'Role not found');
    case CustomRoleServiceErrorCode.ROLE_FORBIDDEN:
      throw new ForbiddenException(error.message || 'Permission denied');
    case CustomRoleServiceErrorCode.ROLE_ALREADY_EXISTS:
      throw new ConflictException(error.message || 'Role already exists');
    case CustomRoleServiceErrorCode.ROLE_INTERNAL:
    case CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED:
    default:
      throw new BadGatewayException(error.message || 'Unrecognized error');
  }
}

@Injectable()
export class CustomRoleService implements OnModuleInit {
  private customRoleService: CustomRoleServiceClient;
  private readonly logger = getLogger('CustomRoleService');

  constructor(
    @Inject('CustomRoleService') private customRoleClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.customRoleService = withGrpcDeadline(
      this.customRoleClient.getService<CustomRoleServiceClient>(
        'CustomRoleService',
      ),
    );
  }

  async createCustomRole(
    organizationId: string,
    name: string,
    permissions: string[],
  ): Promise<CreateCustomRoleResponse> {
    const result = await parseGRPCResponse(
      this.customRoleService.createCustomRole({
        organizationId,
        name,
        permissions,
      }),
    );
    if (result.success) return result;
    if (result.error) getCustomRoleServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async getCustomRole(id: string): Promise<GetCustomRoleResponse> {
    const result = await parseGRPCResponse(
      this.customRoleService.getCustomRole({ id }),
    );
    if (result.success) return result;
    if (result.error) getCustomRoleServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async listCustomRolesByOrgId(
    organizationId: string,
  ): Promise<ListCustomRolesByOrgIdResponse> {
    const result = await parseGRPCResponse(
      this.customRoleService.listCustomRolesByOrgId({
        organizationId,
      }),
    );
    if (result.success) return result;
    if (result.error) getCustomRoleServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async updateCustomRole(
    id: string,
    name: string,
    permissions: string[] | undefined,
    organizationId: string,
  ): Promise<UpdateCustomRoleResponse> {
    const result = await parseGRPCResponse(
      this.customRoleService.updateCustomRole({
        id,
        name,
        permissions: permissions ?? [],
        organizationId,
      }),
    );
    if (result.success) return result;
    if (result.error) getCustomRoleServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async deleteCustomRole(
    id: string,
    organizationId: string,
  ): Promise<DeleteCustomRoleResponse> {
    const result = await parseGRPCResponse(
      this.customRoleService.deleteCustomRole({
        id,
        organizationId,
      }),
    );
    if (result.success) return result;
    if (result.error) getCustomRoleServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
