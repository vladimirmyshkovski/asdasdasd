import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { EdgeDBService } from '@kvads/edgedb-module';
import { Injectable } from '@nestjs/common';

import {
  createPlan,
  CreatePlanArgs,
  CreatePlanReturns,
  getPlanById,
  GetPlanByIdArgs,
  GetPlanByIdReturns,
  getPlansByChannelId,
  GetPlansByChannelIdArgs,
  GetPlansByChannelIdReturns,
  getPlansByChannelIds,
  GetPlansByChannelIdsArgs,
  GetPlansByChannelIdsReturns,
  isPlanDeletedById,
  IsPlanDeletedByIdArgs,
  IsPlanDeletedByIdReturns,
  switchIsDeletedPlanById,
  SwitchIsDeletedPlanByIdArgs,
  SwitchIsDeletedPlanByIdReturns,
  updatePlanById,
  UpdatePlanByIdArgs,
  UpdatePlanByIdReturns,
} from '../../../edgeql/queries';
import { getLogger } from '../plan.logger';

@Injectable()
export class PlanDatabaseProvider {
  private readonly logger = getLogger('CmsPlanPlanDatabaseProvider');
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getPlansByChannelId(
    args: GetPlansByChannelIdArgs,
  ): Promise<GetPlansByChannelIdReturns> {
    try {
      return getPlansByChannelId(this.$edgedb.client, args);
    } catch (error) {
      console.error('error', error);
      return [];
    }
  }

  async getPlansByChannelIds(
    args: GetPlansByChannelIdsArgs,
  ): Promise<GetPlansByChannelIdsReturns> {
    return getPlansByChannelIds(this.$edgedb.client, args);
  }

  async createPlan(args: CreatePlanArgs): Promise<CreatePlanReturns> {
    return createPlan(this.$edgedb.client, args);
  }

  async getPlanById(args: GetPlanByIdArgs): Promise<GetPlanByIdReturns> {
    return getPlanById(this.$edgedb.client, args);
  }

  async updatePlanById(
    args: UpdatePlanByIdArgs,
  ): Promise<UpdatePlanByIdReturns> {
    return updatePlanById(this.$edgedb.client, args);
  }

  async switchIsDeletedPlanById(
    input: SwitchIsDeletedPlanByIdArgs,
  ): Promise<SwitchIsDeletedPlanByIdReturns> {
    return await switchIsDeletedPlanById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isPlanDeletedById(
    input: IsPlanDeletedByIdArgs,
  ): Promise<IsPlanDeletedByIdReturns> {
    return await isPlanDeletedById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
