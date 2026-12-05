import type {
  UpdateTelegramAppPasswordByIdArgs,
  UpdateTelegramAppPasswordByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class UpdateTelegramAppPasswordByIdInputDto implements UpdateTelegramAppPasswordByIdArgs {
  id: string;
  organizationId: string;
  password: string;
}

export class UpdateTelegramAppPasswordByIdOutputDto implements NonNullable<UpdateTelegramAppPasswordByIdReturns> {
  id: string;
}
