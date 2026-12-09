import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { requireOrganizationId } from './require-organization-id';

describe('requireOrganizationId', () => {
  it('returns the tenant scope', () => {
    expect(requireOrganizationId({ organizationId: 'org-1' })).toBe('org-1');
  });

  it('rejects a missing or empty tenant scope', () => {
    for (const request of [{}, { organizationId: '' }]) {
      try {
        requireOrganizationId(request);
        throw new Error('expected a rejection');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          code: status.PERMISSION_DENIED,
          message: 'Missing organization context',
        });
      }
    }
  });
});
