import { Metadata, status } from '@grpc/grpc-js';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import {
  INTERNAL_CONTEXT_HEADER,
  verifyInternalContext,
} from '@kvads/common-module';
import { Observable, firstValueFrom, from } from 'rxjs';
import { internalContextStorage } from './internal-context.context';

/**
 * auth-service trusts `organizationId` from the request payload. The gateway
 * signs the org it authorized and the acting account in `x-internal-context`;
 * an org-scoped RPC without a valid token is rejected, and the signed org wins
 * over the payload. The verified context is exposed through an ALS so services
 * can record the actor in the audit log. Requests that carry no org (account,
 * health, invitation by token) are unchanged.
 */
@Injectable()
export class InternalContextInterceptor implements NestInterceptor {
  constructor(
    private readonly secret: string,
    private readonly now: () => number = Date.now,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'rpc') {
      return next.handle();
    }
    if (context.getClass().name === 'HealthController') {
      return next.handle();
    }
    const data = context.switchToRpc().getData<{ organizationId?: unknown }>();
    const organizationId =
      typeof data?.organizationId === 'string' ? data.organizationId : '';
    const metadata = context.switchToRpc().getContext<Metadata>();
    const raw = metadata?.get?.(INTERNAL_CONTEXT_HEADER)?.[0];
    const token = typeof raw === 'string' ? raw : undefined;

    if (!token) {
      if (organizationId) {
        throw new RpcException({
          code: status.PERMISSION_DENIED,
          message: `Missing ${INTERNAL_CONTEXT_HEADER} for an organization-scoped RPC`,
        });
      }
      return next.handle();
    }

    const verified = verifyInternalContext(token, this.secret, this.now());
    if (!verified) {
      throw new RpcException({
        code: status.PERMISSION_DENIED,
        message: `Invalid or expired ${INTERNAL_CONTEXT_HEADER}`,
      });
    }
    if (organizationId) {
      data.organizationId = verified.organizationId;
    }
    return from(
      internalContextStorage.run(verified, () => firstValueFrom(next.handle())),
    );
  }
}
