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
  ListOrganizationsResponse,
  ORGANIZATION_SERVICE_NAME,
  OrganizationServiceClient,
} from '@proto/auth/organization.pb';
import { getLogger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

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
    this.organizationService = withGrpcDeadline(
      this.orgClient.getService<OrganizationServiceClient>(
        ORGANIZATION_SERVICE_NAME,
      ),
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // A route may need the tenant scope without a permission gate (e.g. GQL
    // `@ResolveField` resolvers that call cms-service). Resolve the org
    // whenever the caller is authenticated; public routes stay untouched.
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    // Extract account_id and org_id from the request (set by GqlAuthGuard)
    const accountId = req.user?.accountId ?? req.user?.sub ?? req.user?.account;
    const permissions = requiredPermissions ?? [];
    if (permissions.length === 0 && !accountId) {
      return true;
    }
    // Prefer the explicit `X-Org-Id` header so cross-org operations
    // (e.g. a freshApiKey carrier org acting on a newly created org)
    // resolve to the resource's actual org instead of the api-key's
    // carrier org. Falls back to the api-key's bound orgId.
    // Reason: if we used req.user.organizationId first, an api-key bound
    // to org A would silently fail to operate on org B (the one it just
    // created or was just invited to). Order matters.
    let organizationId: string | undefined =
      (typeof req.headers?.['x-org-id'] === 'string'
        ? (req.headers['x-org-id'] as string)
        : undefined) ?? req.user?.organizationId;

    if (!accountId) {
      throw new ForbiddenException('Account not found in context');
    }

    // JWT sessions carry no organization claim (a user may belong to
    // several orgs). Resolve the account's first organization so reads
    // and writes stay tenant-scoped instead of unscoped; multi-org
    // clients should send X-Org-Id explicitly.
    if (!organizationId) {
      organizationId = await this.getPrimaryOrganizationId(accountId);
    }

    // Legacy last resort: some JWTs (and every `signAs()` e2e token) reuse
    // the `account` claim as the tenant. Kept so existing telegram/cms
    // callers keep working; scoping a request to a non-existent org just
    // yields empty results.
    if (!organizationId) {
      organizationId = req.user?.account;
    }

    if (!organizationId) {
      throw new ForbiddenException('Organization ID not found in context');
    }

    // Exposed to CorrelationIdInterceptor -> gRPC metadata for downstream
    // tenant scoping (cms-service).
    req.organizationId = organizationId;

    if (permissions.length === 0) {
      return true;
    }

    // Check each required permission
    for (const permission of permissions) {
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

  private async getPrimaryOrganizationId(
    accountId: string,
  ): Promise<string | undefined> {
    try {
      const response = await parseGRPCResponse<ListOrganizationsResponse>(
        this.organizationService.listOrganizations({ accountId }),
      );
      const organizations = response.success?.organizations ?? [];
      if (organizations.length > 1) {
        this.logger.warn(
          'Multiple organizations and no X-Org-Id header; using the first one',
          { accountId },
        );
      }
      return organizations[0]?.id;
    } catch (error) {
      this.logger.error('Error resolving organization for account', error, {
        accountId,
      });
      return undefined;
    }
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
