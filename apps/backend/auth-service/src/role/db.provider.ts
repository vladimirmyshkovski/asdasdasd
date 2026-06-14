import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createCustomRole,
  listCustomRolesByOrgId,
  updateCustomRoleById,
} from '@edgeql/queries';

@Injectable()
export class RoleDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createCustomRole(request: {
    name: string;
    org_id: string;
    permissions: string;
  }) {
    return createCustomRole(this.$gel.client, request);
  }

  async listCustomRolesByOrgId(request: { org_id: string }) {
    return listCustomRolesByOrgId(this.$gel.client, request);
  }

  async updateCustomRoleById(request: {
    role_id: string;
    permissions: string;
  }) {
    return updateCustomRoleById(this.$gel.client, request);
  }

  async getCustomRoleById(
    id: string,
  ): Promise<{ id: string; name: string; permissions: string[] } | null> {
    const result = await this.$gel.client.queryJSON(
      `SELECT auth::CustomRole { id, name, permissions } FILTER .id = <uuid>$0 LIMIT 1`,
      [id],
    );
    const roles = JSON.parse(result);
    return roles.length > 0 ? roles[0] : null;
  }
}
