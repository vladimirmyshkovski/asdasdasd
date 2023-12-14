import type {
  UpdateTelegramAppPhoneCodeHashByIdArgs,
  UpdateTelegramAppPhoneCodeHashByIdReturns,
} from '../../../edgeql/queries';

export class UpdateTelegramAppPhoneCodeHashByIdInputDto
  implements UpdateTelegramAppPhoneCodeHashByIdArgs
{
  id: string;
  phoneCodeHash: string;
}

export class UpdateTelegramAppPhoneCodeHashByIdOutputDto
  implements NonNullable<UpdateTelegramAppPhoneCodeHashByIdReturns>
{
  id: string;
}
