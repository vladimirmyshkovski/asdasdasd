import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';

/**
 * Returns the tenant scope injected by OrganizationContextInterceptor.
 * Internal call paths (queues, scheduled tasks) must pass it explicitly.
 */
export function requireOrganizationId(request: {
  organizationId?: string;
}): string {
  if (!request.organizationId) {
    throw new RpcException({
      code: status.PERMISSION_DENIED,
      message: 'Missing organization context',
    });
  }
  return request.organizationId;
}
