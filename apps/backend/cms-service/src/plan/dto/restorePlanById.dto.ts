import { RestorePlanByIdRequest } from '@kvads/proto/dist/target/cms/plan.pb';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}
