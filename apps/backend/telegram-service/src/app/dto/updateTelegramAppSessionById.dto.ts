import type {
  UpdateTelegramAppSessionByIdArgs,
  UpdateTelegramAppSessionByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class UpdateTelegramAppSessionByIdInputDto
  implements UpdateTelegramAppSessionByIdArgs
{
  id: string;
  sessionString: string;
}

export class UpdateTelegramAppSessionByIdOutputDto
  implements NonNullable<UpdateTelegramAppSessionByIdReturns>
{
  id: string;
}
