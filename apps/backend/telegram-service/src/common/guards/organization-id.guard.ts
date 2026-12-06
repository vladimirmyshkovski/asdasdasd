import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Rejects malformed inter-service organizationId values with gRPC
 * INVALID_ARGUMENT before they reach EdgeQL (`<uuid>$organizationId`).
 * Missing/empty values are left to the handler's optional/legacy logic.
 */
@Injectable()
export class OrganizationIdGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const data = context
      .switchToRpc()
      .getData<Record<string, unknown> | undefined>();
    const organizationId = data?.organizationId;

    if (
      organizationId === undefined ||
      organizationId === null ||
      organizationId === ''
    ) {
      return true;
    }

    if (typeof organizationId !== 'string' || !UUID_RE.test(organizationId)) {
      throw new RpcException({
        code: status.INVALID_ARGUMENT,
        message: 'organizationId must be a UUID',
      });
    }

    return true;
  }
}
