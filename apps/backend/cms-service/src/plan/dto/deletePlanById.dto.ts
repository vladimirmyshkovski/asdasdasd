import { DeletePlanByIdRequest } from '@proto/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
