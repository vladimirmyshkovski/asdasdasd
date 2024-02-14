import type {
  UpdateTelegramAppPasswordByIdArgs,
  UpdateTelegramAppPasswordByIdReturns,
} from '../../../edgeql/queries';

export class UpdateTelegramAppPasswordByIdInputDto
  implements UpdateTelegramAppPasswordByIdArgs
{
  id: string;
  password: string;
}

export class UpdateTelegramAppPasswordByIdOutputDto
  implements NonNullable<UpdateTelegramAppPasswordByIdReturns>
{
  id: string;
}
