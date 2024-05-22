import { DeletePlanByIdRequest } from '../plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
