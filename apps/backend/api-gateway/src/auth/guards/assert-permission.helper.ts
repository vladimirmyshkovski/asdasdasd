import { ForbiddenException } from '@nestjs/common';
import { OrganizationService } from '../organization/organization.service';

/**
 * Assert that `accountId` holds `permission` in the resource organization.
 *
 * Always pass the org of the resource being mutated — never the caller's
 * API-key org — otherwise a key from org A can act on org B.
 */
export async function assertPermission(
  organizationService: OrganizationService,
  accountId: string,
  organizationId: string,
  permission: string,
): Promise<void> {
  const { success } = await organizationService.checkPermission({
    accountId,
    organizationId,
    permission,
  });
  if (!success?.hasPermission) {
    throw new ForbiddenException('Insufficient permissions');
  }
}
