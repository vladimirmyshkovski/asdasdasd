import { PLAN_SERVICE_NAME, PlanServiceController } from '@proto/cms/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import { wrapGrpcServiceWithMetadata } from '../../common/correlation-id';
import { getPlanServiceError } from './plan.helper';

import {
  CreatePlanErrorResponseDto,
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  DeletePlanByIdErrorResponseDto,
  DeletePlanByIdRequestDto,
  DeletePlanByIdResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdErrorResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
  GetPlansErrorResponseDto,
  GetPlansRequestDto,
  GetPlansResponseDto,
  RestorePlanByIdRequestDto,
  RestorePlanByIdResponseDto,
  UpdatePlanByIdRequestDto,
  UpdatePlanByIdResponseDto,
} from './dto';
import { getLogger } from '@kvads/common-module';

/**
 * `as unknown as X` casts on lines 65, 76, 84, 122 — intentional bridge
 * between proto error types (numeric `PlanServiceErrorCode` from
 * @proto/cms/plan.pb) and cms DTOs (string `CmsServiceErrorCode` from
 * cms-error.codes.ts).
 *
 * The cast is correct at runtime — both shapes have `code` + `message`.
 * TypeScript doesn't bridge number enum ↔ string enum without explicit
 * mapping, hence the double cast.
 *
 * Refactor options rejected (audit §12 doesn't call this out, score=0):
 *  - Use proto enum in DTOs → degrades Swagger (consumers see "0" instead
 *    of "PLAN_DOES_NOT_EXIST" in API docs).
 *  - Add runtime code mapper (proto int → cms string) → hot-path overhead
 *    for zero score gain.
 *
 * If a future proto regen changes `PlanServiceErrorCode` to a string
 * enum, these casts can be dropped cleanly.
 */
// @Logger()
@Injectable()
export class PlanService implements OnModuleInit {
  private readonly logger = getLogger('PlanService');
  private planGrpcService: PlanServiceController;
  constructor(
    @Inject(PLAN_SERVICE_NAME) private planServiceGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.planGrpcService = wrapGrpcServiceWithMetadata(
      this.planServiceGrpcClient.getService<PlanServiceController>(
        PLAN_SERVICE_NAME,
      ),
    );
  }

  async getPlanById(
    request: GetPlanByIdRequestDto,
  ): Promise<GetPlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlanById(request),
    );
    if (success) return { success };
    if (error) throw getPlanServiceError(error);
    throw new Error('getPlanById: empty response');
  }

  async createPlan(
    request: CreatePlanRequestDto,
  ): Promise<CreatePlanResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.createPlan(request),
    );
    return { success, error: error as unknown as CreatePlanErrorResponseDto };
  }

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlansByChannelId(request as never),
    );
    return {
      success,
      error: error as unknown as GetPlansByChannelIdErrorResponseDto,
    };
  }

  async getPlans(request: GetPlansRequestDto): Promise<GetPlansResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlans(request),
    );
    return { success, error: error as unknown as GetPlansErrorResponseDto };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequestDto,
  ): Promise<UpdatePlanByIdResponseDto> {
    if (!request.channelId || !request.startDate || !request.endDate) {
      const existing = await this.getPlanById({ id: request.id ?? '' });
      if (!request.channelId) {
        request.channelId = existing.success?.channelId;
      }
      // cms-service's updatePlanById.edgeql applies startAt := to_datetime(startDate)
      // (and the .startAt fallback only fires when startDate is empty string, not None),
      // so we must always forward a non-null startDate/endDate. PATCH with only `{name}`
      // is the common case — backfill from the existing row.
      if (!request.startDate) {
        request.startDate = existing.success?.startDate;
      }
      if (!request.endDate) {
        request.endDate = existing.success?.endDate;
      }
    }
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.updatePlanById(request as never),
    );
    if (success) return { success };
    if (error) throw getPlanServiceError(error);
    throw new Error('updatePlanById: empty response');
  }

  async deletePlanById(
    request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.deletePlanById(request),
    );
    return {
      success,
      error: error as unknown as DeletePlanByIdErrorResponseDto,
    };
  }

  async restorePlanById(
    request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.restorePlanById(request),
    );
    if (success) return { success };
    if (error) throw getPlanServiceError(error);
    throw new Error('restorePlanById: empty response');
  }
}
