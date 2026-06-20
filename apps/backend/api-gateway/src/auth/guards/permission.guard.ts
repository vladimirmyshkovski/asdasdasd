import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Reflector } from '@nestjs/core';
import {
  CheckPermissionRequest,
  CheckPermissionResponse,
  ORGANIZATION_SERVICE_NAME,
  OrganizationServiceClient,
} from '@proto/auth/organization.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';
import { logger } from '../auth.logger';

export const PERMISSIONS_KEY = 'permissions';

@Logger()
@Injectable()
export class PermissionGuard implements CanActivate, OnModuleInit {
  private readonly logger = logger;
  private organizationService: OrganizationServiceClient;

  constructor(
    @Inject(ORGANIZATION_SERVICE_NAME) private readonly orgClient: ClientGrpc,
    private readonly reflector: Reflector,
  ) {}

  onModuleInit() {
    this.organizationService =
      this.orgClient.getService<OrganizationServiceClient>(
        ORGANIZATION_SERVICE_NAME,
      );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    // Extract account_id and org_id from the request (set by GqlAuthGuard)
    const accountId = req.user?.accountId ?? req.user?.account;
    const organizationId = req.user?.organizationId ?? req.headers['x-org-id'];

    if (!accountId) {
      throw new ForbiddenException('Account not found in context');
    }

    if (!organizationId) {
      throw new ForbiddenException('Organization ID not found in context');
    }

    // Check each required permission
    for (const permission of requiredPermissions) {
      const hasPermission = await this.checkPermission(
        accountId,
        organizationId,
        permission,
      );
      if (hasPermission) {
        return true;
      }
    }

    throw new ForbiddenException('Insufficient permissions');
  }

  private async checkPermission(
    accountId: string,
    organizationId: string,
    permission: string,
  ): Promise<boolean> {
    try {
      const request: CheckPermissionRequest = {
        accountId,
        organizationId,
        permission,
      };

      const response = await parseGRPCResponse<CheckPermissionResponse>(
        this.organizationService.checkPermission(request),
      );

      if (response.success) {
        return response.success.hasPermission;
      }

      if (response.error) {
        this.logger.warn(`Permission check failed: ${response.error.message}`, {
          accountId,
          organizationId,
          permission,
          code: response.error.code,
        });
        return false;
      }

      return false;
    } catch (error) {
      this.logger.error('Error checking permission', error, {
        accountId,
        organizationId,
        permission,
      });
      return false;
    }
  }
}
