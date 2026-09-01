import { GelService } from '@kvads/gel-module';
import { Injectable } from '@nestjs/common';
import {
  createPlan,
  CreatePlanArgs,
  CreatePlanReturns,
  getPlanById,
  GetPlanByIdArgs,
  GetPlanByIdReturns,
  getPlans,
  GetPlansArgs,
  GetPlansReturns,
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
  private readonly logger = getLogger('CmsPlanDatabaseProvider');
  constructor(private readonly $gel: GelService) {}

  async getPlansByChannelId(
    args: GetPlansByChannelIdArgs,
  ): Promise<GetPlansByChannelIdReturns> {
    try {
      return getPlansByChannelId(this.$gel.client, args);
    } catch {
      return [];
    }
  }

  async getPlans(args: GetPlansArgs): Promise<GetPlansReturns> {
    try {
      return getPlans(this.$gel.client, args);
    } catch {
      return [];
    }
  }

  async getPlansByChannelIds(
    args: GetPlansByChannelIdsArgs,
  ): Promise<GetPlansByChannelIdsReturns> {
    return getPlansByChannelIds(this.$gel.client, args);
  }

  async createPlan(args: CreatePlanArgs): Promise<CreatePlanReturns> {
    return createPlan(this.$gel.client, args);
  }

  async getPlanById(args: GetPlanByIdArgs): Promise<GetPlanByIdReturns> {
    return getPlanById(this.$gel.client, args);
  }

  async updatePlanById(
    args: UpdatePlanByIdArgs,
  ): Promise<UpdatePlanByIdReturns> {
    return updatePlanById(this.$gel.client, args);
  }

  async switchIsDeletedPlanById(
    input: SwitchIsDeletedPlanByIdArgs,
  ): Promise<SwitchIsDeletedPlanByIdReturns> {
    return await switchIsDeletedPlanById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isPlanDeletedById(
    input: IsPlanDeletedByIdArgs,
  ): Promise<IsPlanDeletedByIdReturns> {
    return await isPlanDeletedById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
