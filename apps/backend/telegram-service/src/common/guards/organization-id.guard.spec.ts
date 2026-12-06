import { ExecutionContext } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { OrganizationIdGuard } from './organization-id.guard';

function ctx(data: Record<string, unknown>): ExecutionContext {
  return {
    switchToRpc: () => ({ getData: () => data }),
  } as unknown as ExecutionContext;
}

describe('OrganizationIdGuard', () => {
  const guard = new OrganizationIdGuard();

  it('allows a valid UUID', () => {
    expect(
      guard.canActivate(
        ctx({ organizationId: '11111111-1111-4111-8111-111111111111' }),
      ),
    ).toBe(true);
  });

  it('allows a missing organizationId', () => {
    expect(guard.canActivate(ctx({}))).toBe(true);
  });

  it('rejects a malformed organizationId with INVALID_ARGUMENT', () => {
    expect(() =>
      guard.canActivate(ctx({ organizationId: 'not-a-uuid' })),
    ).toThrow(RpcException);

    try {
      guard.canActivate(ctx({ organizationId: 'not-a-uuid' }));
    } catch (error) {
      expect((error as RpcException).getError()).toMatchObject({
        code: status.INVALID_ARGUMENT,
        message: 'organizationId must be a UUID',
      });
    }
  });
});
