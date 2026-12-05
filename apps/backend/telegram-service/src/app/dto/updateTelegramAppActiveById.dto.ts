import type {
  UpdateTelegramAppActiveByIdArgs,
  UpdateTelegramAppActiveByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class UpdateTelegramAppActiveByIdInputDto implements UpdateTelegramAppActiveByIdArgs {
  id: string;
  organizationId: string;
  active: boolean;
}

export class UpdateTelegramAppActiveByIdOutputDto implements NonNullable<UpdateTelegramAppActiveByIdReturns> {
  id: string;
}
