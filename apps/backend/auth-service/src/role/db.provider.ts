import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createCustomRole,
  listCustomRolesByOrgId,
  updateCustomRole,
  getCustomRoleById,
  customRoleInUse,
  deleteCustomRole,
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

  async updateCustomRole(request: {
    roleId: string;
    orgId: string;
    name: string;
    permissions: string;
  }) {
    return updateCustomRole(this.$gel.client, request);
  }

  async isCustomRoleInUse(roleId: string) {
    return customRoleInUse(this.$gel.client, { roleId });
  }

  async deleteCustomRole(request: { roleId: string; orgId: string }) {
    return deleteCustomRole(this.$gel.client, request);
  }

  async getCustomRoleById(id: string): Promise<{
    id: string;
    name: string;
    permissions: string[];
    organization: { id: string };
  } | null> {
    const result = await getCustomRoleById(this.$gel.client, { id });
    return result ?? null;
  }
}
