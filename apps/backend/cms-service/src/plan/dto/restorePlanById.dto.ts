import { RestorePlanByIdRequest } from '../plan.pb';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}
