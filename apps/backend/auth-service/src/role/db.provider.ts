import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createCustomRole,
  listCustomRolesByOrgId,
  updateCustomRoleById,
  getCustomRoleById,
} from '../../edgeql/queries';

@Injectable()
export class RoleDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createCustomRole(request: {
    name: string;
    orgId: string;
    permissions: string;
  }) {
    return createCustomRole(this.$gel.client, request);
  }

  async listCustomRolesByOrgId(request: { orgId: string }) {
    return listCustomRolesByOrgId(this.$gel.client, request);
  }

  async updateCustomRoleById(request: { roleId: string; permissions: string }) {
    return updateCustomRoleById(this.$gel.client, request);
  }

  async getCustomRoleById(
    id: string,
  ): Promise<{ id: string; name: string; permissions: string[] } | null> {
    const result = await getCustomRoleById(this.$gel.client, { id });
    return result ?? null;
  }
}
