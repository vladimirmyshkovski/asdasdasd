import {
  RestorePlanByIdErrorResponse,
  RestorePlanByIdErrorResponse_ErrorCode,
  RestorePlanByIdRequest,
  RestorePlanByIdResponse,
} from '../plan.pb';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}
