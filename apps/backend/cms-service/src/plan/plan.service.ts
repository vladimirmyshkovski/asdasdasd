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
  RestorePlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@kvads/proto/target/cms/plan.pb';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CmsServiceError } from '@kvads/common-module';
import { Injectable } from '@nestjs/common';

import { DeletePlanByIdRequestDto, RestorePlanByIdRequestDto } from './dto';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { getLogger } from './plan.logger';
import { requireOrganizationId } from '../common/require-organization-id';
import { assertDateRange } from '../common/validation';
import { AuditLogService } from '../audit-log';
import { PlanDatabaseProvider } from './providers';

@Injectable()
export class PlanService {
  private readonly logger = getLogger('CmsPlanService');
  constructor(
    private readonly planDatabaseProvider: PlanDatabaseProvider,
    private readonly emitter: EventEmitter2,
    private readonly auditLog: AuditLogService,
  ) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    assertDateRange(request.startDate, request.endDate);
    const organizationId = requireOrganizationId(request);
    const success = await this.planDatabaseProvider.createPlan({
      ...request,
      organizationId,
    });
    this.emitter.emit(
      LIFECYCLE_EVENTS.PLAN_CREATED,
      buildLifecycleEvent(success.id, 'created'),
    );
    await this.auditLog.recordAction({
      action: 'PlanCreate',
      resourceType: 'Plan',
      resourceId: success.id,
      metadata: { organizationId },
    });
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const { id } = request;
    const success = await this.planDatabaseProvider.getPlanById({
      id,
      organizationId: requireOrganizationId(request),
    });

    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    return {
      success: {
        id,
        ...success,
      },
    };
  }

  async getPlansByChannelId(
    input: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    const plans = await this.planDatabaseProvider.getPlansByChannelId({
      ...input,
      organizationId: requireOrganizationId(input),
    });
    return { success: { plans: plans || [] } };
  }

  async getPlans(input: GetPlansRequest): Promise<GetPlansResponse> {
    // gRPC ts-proto deserializes int64 as Long objects ({low, high, unsigned});
    // Gel's Int64Codec expects a JS number, not a Long instance — without
    // this conversion the EdgeQL encoder throws "a number was expected, got '0'".
    // Long from '@grpc/grpc-js' ships .toNumber() for safe conversion of values
    // up to 2^53; we also handle plain numbers/strings for defensive coverage.
    const toNumber = (v: unknown): number | undefined => {
      if (v == null) return undefined;
      if (typeof v === 'number') return v;
      if (typeof v === 'string') return Number(v);
      if (
        typeof v === 'object' &&
        'toNumber' in v &&
        typeof (v as { toNumber: () => number }).toNumber === 'function'
      ) {
        return (v as { toNumber: () => number }).toNumber();
      }
      return Number(v);
    };
    const plans = await this.planDatabaseProvider.getPlans({
      organizationId: requireOrganizationId(input),
      offset: toNumber(input.offset),
      limit: toNumber(input.limit),
    });
    return { success: { plans: plans || [] } };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    assertDateRange(request.startDate, request.endDate);
    const success = await this.planDatabaseProvider.updatePlanById({
      ...request,
      organizationId: requireOrganizationId(request),
    });

    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${request.id} not found`,
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.PLAN_UPDATED,
      buildLifecycleEvent(request.id, 'updated'),
    );
    await this.auditLog.recordAction({
      action: 'PlanUpdate',
      resourceType: 'Plan',
      resourceId: request.id,
      metadata: { organizationId: request.organizationId },
    });
    return { success };
  }

  async getPlansByChannelIds(
    input: GetPlansByChannelIdsRequest,
  ): Promise<GetPlansByChannelIdsResponse> {
    const plans = await this.planDatabaseProvider.getPlansByChannelIds({
      ...input,
      organizationId: requireOrganizationId(input),
    });
    return { success: { plans } };
  }

  async deletePlanById(
    request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponse> {
    const { id } = request;
    const organizationId = requireOrganizationId(request);
    const plan = await this.planDatabaseProvider.isPlanDeletedById({
      id,
      organizationId,
    });
    if (!plan || plan.isDeleted) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} does not exist or already deleted`,
      });
    }

    const success = await this.planDatabaseProvider.switchIsDeletedPlanById({
      ...request,
      organizationId,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.PLAN_DELETED,
      buildLifecycleEvent(id, 'deleted'),
    );
    await this.auditLog.recordAction({
      action: 'PlanDelete',
      resourceType: 'Plan',
      resourceId: id,
      metadata: { organizationId },
    });
    return { success };
  }

  async restorePlanById(
    request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponse> {
    const { id } = request;
    const organizationId = requireOrganizationId(request);
    const result = await this.planDatabaseProvider.isPlanDeletedById({
      id,
      organizationId,
    });
    if (result && !result.isDeleted) {
      throw new CmsServiceError({
        code: 'PLAN_IS_NOT_DELETED',
        message: `Plan ${id} is not deleted`,
      });
    }

    const success = await this.planDatabaseProvider.switchIsDeletedPlanById({
      ...request,
      organizationId,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    await this.auditLog.recordAction({
      action: 'PlanUpdate',
      resourceType: 'Plan',
      resourceId: id,
      metadata: { organizationId, restored: true },
    });
    return { success };
  }
}
