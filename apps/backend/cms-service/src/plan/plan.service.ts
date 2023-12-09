import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createPlan,
  CreatePlanArgs,
  CreatePlanReturns,
} from '../../edgeql/queries';

@Injectable()
export class PlanService {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPlan(args: CreatePlanArgs): Promise<CreatePlanReturns> {
    return createPlan(this.$edgedb.client, args);
  }
}
