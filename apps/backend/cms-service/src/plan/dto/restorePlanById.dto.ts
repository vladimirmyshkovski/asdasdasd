import { RestorePlanByIdRequest } from '@proto/cms/plan.pb';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}
