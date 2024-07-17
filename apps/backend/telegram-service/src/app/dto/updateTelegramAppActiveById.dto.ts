import type {
  UpdateTelegramAppActiveByIdArgs,
  UpdateTelegramAppActiveByIdReturns,
} from '../../../edgeql/queries';

export class UpdateTelegramAppActiveByIdInputDto
  implements UpdateTelegramAppActiveByIdArgs
{
  id: string;
  active: boolean;
}

export class UpdateTelegramAppActiveByIdOutputDto
  implements NonNullable<UpdateTelegramAppActiveByIdReturns>
{
  id: string;
}
