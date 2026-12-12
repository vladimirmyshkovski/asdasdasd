import { Metadata, status } from '@grpc/grpc-js';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import {
  INTERNAL_CONTEXT_TTL_MS,
  signInternalContext,
} from '@kvads/common-module';
import { of } from 'rxjs';
import { InternalContextInterceptor } from './internal-context.interceptor';
import { getInternalContext } from './internal-context.context';

const SECRET = 'test-internal-secret';
const ORG = '11111111-1111-4111-8111-111111111111';

function contextWith(
  data: Record<string, unknown>,
  metadata = new Metadata(),
): ExecutionContext {
  return {
    getType: () => 'rpc',
    getClass: () => ({ name: 'TeamController' }),
    getHandler: () => ({ name: 'createTeam' }),
    switchToRpc: () => ({
      getData: () => data,
      getContext: () => metadata,
    }),
  } as unknown as ExecutionContext;
}

function next(): CallHandler {
  return { handle: () => of('handled') };
}

function withToken(token: string): Metadata {
  const metadata = new Metadata();
  metadata.add('x-internal-context', token);
  return metadata;
}

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return (error as RpcException).getError();
  }
  return undefined;
}

describe('InternalContextInterceptor', () => {
  const interceptor = new InternalContextInterceptor(SECRET, () => 1_000);

  it('leaves an org-less request alone', () => {
    expect(
      interceptor.intercept(contextWith({ token: 'x' }), next()),
    ).toBeDefined();
  });

  it('rejects an org-scoped request without a signature', () => {
    try {
      interceptor.intercept(contextWith({ organizationId: ORG }), next());
      throw new Error('expected rejection');
    } catch (error) {
      expect(error).toBeInstanceOf(RpcException);
      expect((error as RpcException).getError()).toEqual({
        code: status.PERMISSION_DENIED,
        message: expect.stringContaining('Missing x-internal-context'),
      });
    }
  });

  it('overwrites the payload org with the signed one', () => {
    const data = { organizationId: 'attacker-org' };
    const token = signInternalContext(ORG, SECRET, undefined, 1_000);
    interceptor
      .intercept(contextWith(data, withToken(token)), next())
      .subscribe();
    expect(data.organizationId).toBe(ORG);
  });

  it('exposes the signed actor to the handler', () => {
    const token = signInternalContext(ORG, SECRET, 'acc-1', 1_000);
    let seen: string | undefined;
    const handler: CallHandler = {
      handle: () => {
        seen = getInternalContext()?.accountId;
        return of('handled');
      },
    };

    interceptor
      .intercept(
        contextWith({ organizationId: ORG }, withToken(token)),
        handler,
      )
      .subscribe();

    expect(seen).toBe('acc-1');
  });

  it('rejects a token signed with another secret', () => {
    const token = signInternalContext(ORG, 'other-secret', undefined, 1_000);
    expect(
      catchError(() =>
        interceptor.intercept(
          contextWith({ organizationId: ORG }, withToken(token)),
          next(),
        ),
      ),
    ).toMatchObject({ code: status.PERMISSION_DENIED });
  });

  it('rejects an expired token', () => {
    const token = signInternalContext(ORG, SECRET, undefined, 1_000);
    const later = new InternalContextInterceptor(
      SECRET,
      () => 1_000 + INTERNAL_CONTEXT_TTL_MS + 31_000,
    );
    expect(
      catchError(() =>
        later.intercept(
          contextWith({ organizationId: ORG }, withToken(token)),
          next(),
        ),
      ),
    ).toMatchObject({ code: status.PERMISSION_DENIED });
  });
});
