import { DeletePlanByIdRequest } from '@kvads/proto/target/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
