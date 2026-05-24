import { DeletePlanByIdRequest } from '@kvads/proto/src/target/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
