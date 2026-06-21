import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import type {
  CreateOrganizationReturns,
  GetOrganizationByIdReturns,
  GetOrganizationsByAccountReturns,
  UpdateOrganizationByIdReturns,
  DeleteOrganizationByIdReturns,
} from '@edgeql/queries';
import {
  createOrganization,
  getOrganizationById,
  getOrganizationsByAccount,
  updateOrganizationById,
  deleteOrganizationById,
} from '@edgeql/queries';

@Injectable()
export class OrganizationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createOrganization(request: {
    accountId?: string;
    name: string;
    description?: string;
  }): Promise<CreateOrganizationReturns> {
    return createOrganization(this.$gel.client, {
      accountId: request.accountId ?? '',
      name: request.name,
    });
  }

  async getOrganizationById(request: {
    id: string;
  }): Promise<GetOrganizationByIdReturns> {
    return getOrganizationById(this.$gel.client, request);
  }

  async getOrganizationsByAccount(request: {
    accountId: string;
  }): Promise<GetOrganizationsByAccountReturns> {
    return getOrganizationsByAccount(this.$gel.client, request);
  }

  async updateOrganizationById(request: {
    id: string;
    name: string;
  }): Promise<UpdateOrganizationByIdReturns> {
    return updateOrganizationById(this.$gel.client, request);
  }

  async deleteOrganizationById(request: {
    id: string;
  }): Promise<DeleteOrganizationByIdReturns> {
    return deleteOrganizationById(this.$gel.client, request);
  }
}
