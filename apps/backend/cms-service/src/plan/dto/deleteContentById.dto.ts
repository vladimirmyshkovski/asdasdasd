import {
  DeletePlanByIdErrorResponse,
  DeletePlanByIdErrorResponse_ErrorCode,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
} from '../plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
