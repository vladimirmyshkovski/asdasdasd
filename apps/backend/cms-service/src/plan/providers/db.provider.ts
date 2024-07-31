import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  getPlansByChannelId,
  getPlansByChannelIds,
  createPlan,
  CreatePlanArgs,
  CreatePlanReturns,
  getPlanById,
  GetPlanByIdArgs,
  GetPlanByIdReturns,
  isPlanDeletedById,
  IsPlanDeletedByIdArgs,
  IsPlanDeletedByIdReturns,
  switchIsDeletedPlanById,
  SwitchIsDeletedPlanByIdArgs,
  SwitchIsDeletedPlanByIdReturns,
  updatePlanById,
  UpdatePlanByIdArgs,
  UpdatePlanByIdReturns,
  GetPlansByChannelIdReturns,
  GetPlansByChannelIdArgs,
  GetPlansByChannelIdsArgs,
  GetPlansByChannelIdsReturns,
} from '../../../edgeql/queries';

@Injectable()
export class PlanDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getPlansByChannelId(
    args: GetPlansByChannelIdArgs,
  ): Promise<GetPlansByChannelIdReturns> {
    return getPlansByChannelId(this.$edgedb.client, args);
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
