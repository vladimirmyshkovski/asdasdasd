import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Global,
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
import { getLogger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';

export const PERMISSIONS_KEY = 'permissions';

@Global()
@Injectable()
export class PermissionGuard implements CanActivate, OnModuleInit {
  private readonly logger = getLogger('PermissionGuard');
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
    const accountId = req.user?.accountId ?? req.user?.sub ?? req.user?.account;
    // Prefer the explicit `X-Org-Id` header so cross-org operations
    // (e.g. a freshApiKey carrier org acting on a newly created org)
    // resolve to the resource's actual org instead of the api-key's
    // carrier org. Falls back to the api-key's bound orgId.
    // Reason: if we used req.user.organizationId first, an api-key bound
    // to org A would silently fail to operate on org B (the one it just
    // created or was just invited to). Order matters.
    const organizationId =
      (typeof req.headers['x-org-id'] === 'string'
        ? (req.headers['x-org-id'] as string)
        : undefined) ??
      req.user?.organizationId ??
      req.user?.account;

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
