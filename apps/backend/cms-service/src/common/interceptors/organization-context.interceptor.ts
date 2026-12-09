import { Metadata } from '@grpc/grpc-js';
import { status } from '@grpc/grpc-js';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable } from 'rxjs';

export const ORGANIZATION_ID_METADATA_KEY = 'x-organization-id';

/**
 * Copies the tenant scope from the gRPC metadata (attached by api-gateway's
 * `wrapGrpcServiceWithMetadata`) onto the request object, overwriting any
 * `organizationId` the caller put in the payload. Rejects calls without the
 * metadata so no query can run unscoped.
 */
@Injectable()
export class OrganizationContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'rpc') {
      return next.handle();
    }
    // Probes call grpc.health.v1 without tenant metadata.
    if (context.getClass().name === 'HealthController') {
      return next.handle();
    }
    const metadata = context.switchToRpc().getContext<Metadata>();
    const data = context.switchToRpc().getData<{ organizationId?: string }>();
    const values = metadata?.get?.(ORGANIZATION_ID_METADATA_KEY) ?? [];
    const organizationId =
      typeof values[0] === 'string' ? values[0] : undefined;
    if (!organizationId) {
      throw new RpcException({
        code: status.PERMISSION_DENIED,
        message: 'Missing organization context',
      });
    }
    data.organizationId = organizationId;
    return next.handle();
  }
}
