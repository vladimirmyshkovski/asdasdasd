import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  getPlansByChannel,
  getPlansByChannels,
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
  GetPlansByChannelReturns,
  GetPlansByChannelArgs,
  GetPlansByChannelsArgs,
  GetPlansByChannelsReturns,
} from '../../../edgeql/queries';

@Injectable()
export class PlanDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getPlansByChannel(
    args: GetPlansByChannelArgs,
  ): Promise<GetPlansByChannelReturns> {
    return getPlansByChannel(this.$edgedb.client, args);
  }

  async getPlansByChannels(
    args: GetPlansByChannelsArgs,
  ): Promise<GetPlansByChannelsReturns> {
    return getPlansByChannels(this.$edgedb.client, args);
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
