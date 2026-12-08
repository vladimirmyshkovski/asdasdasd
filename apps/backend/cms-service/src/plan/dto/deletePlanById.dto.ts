import { DeletePlanByIdRequest } from '@kvads/proto/target/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  id: string;
  organizationId?: string;
  readonly isDeleted: boolean = true;
}
