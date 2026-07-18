import {
  CreatePlanRequest,
  CreatePlanResponse,
  DeletePlanByIdResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdsRequest,
  GetPlansByChannelIdsResponse,
  GetPlansRequest,
  GetPlansResponse,
  PlanServiceErrorCode,
  RestorePlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@kvads/proto/target/cms/plan.pb';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';

import { DeletePlanByIdRequestDto, RestorePlanByIdRequestDto } from './dto';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { handlePlanServiceError } from './plan.helper';
import { getLogger } from './plan.logger';
import { PlanDatabaseProvider } from './providers';

// @Logger()
@Injectable()
export class PlanService {
  private readonly logger = getLogger('CmsPlanService');
  constructor(
    private readonly planDatabaseProvider: PlanDatabaseProvider,
    private readonly emitter: EventEmitter2,
  ) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planDatabaseProvider.createPlan(request);
    this.emitter.emit(
      LIFECYCLE_EVENTS.PLAN_CREATED,
      buildLifecycleEvent(success.id, 'created'),
    );
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const { id } = request;
    const success = await this.planDatabaseProvider.getPlanById({
      id: request.id,
    });

    if (success) {
      return {
        success: {
          id,
          ...success,
        },
      };
    } else {
      return handlePlanServiceError({
        code: PlanServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async getPlansByChannelId(
    input: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    // TODO: We need to check if channel exists, but, we can filter for
    // `channel` even it's not exists in the database
    const plans = await this.planDatabaseProvider.getPlansByChannelId(input);
    return { success: { plans: plans || [] } };
  }

  async getPlans(input: GetPlansRequest): Promise<GetPlansResponse> {
    const plans = await this.planDatabaseProvider.getPlans(input);
    return { success: { plans: plans || [] } };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    const success = await this.planDatabaseProvider.updatePlanById(request);

    if (success) {
      this.emitter.emit(
        LIFECYCLE_EVENTS.PLAN_UPDATED,
        buildLifecycleEvent(request.id, 'updated'),
      );
      return { success: success };
    } else {
      return handlePlanServiceError({
        code: PlanServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async getPlansByChannelIds(
    input: GetPlansByChannelIdsRequest,
  ): Promise<GetPlansByChannelIdsResponse> {
    const plans = await this.planDatabaseProvider.getPlansByChannelIds(input);
    return { success: { plans } };
  }

  async deletePlanById(
    request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponse> {
    const { id } = request;
    try {
      const plan = await this.planDatabaseProvider.isPlanDeletedById({
        id,
      });
      if (!plan || plan.isDeleted) throw new Error('DOES_NOT_EXIST');

      const success =
        await this.planDatabaseProvider.switchIsDeletedPlanById(request);
      if (success) {
        this.emitter.emit(
          LIFECYCLE_EVENTS.PLAN_DELETED,
          buildLifecycleEvent(id, 'deleted'),
        );
        return { success };
      }
      return handlePlanServiceError({
        code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePlanServiceError(err);
    }
  }

  async restorePlanById(
    request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponse> {
    const { id } = request;
    try {
      const result = await this.planDatabaseProvider.isPlanDeletedById({
        id,
      });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success =
        await this.planDatabaseProvider.switchIsDeletedPlanById(request);
      if (success) return { success };
      return handlePlanServiceError({
        code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePlanServiceError(err);
    }
  }
}
