import { RestorePlanByIdRequest } from '@kvads/proto/target/cms/plan.pb';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  id: string;
  organizationId?: string;
  readonly isDeleted: boolean = false;
}
