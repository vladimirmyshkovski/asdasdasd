import type {
  UpdateTelegramAppPhoneCodeHashByIdArgs,
  UpdateTelegramAppPhoneCodeHashByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class UpdateTelegramAppPhoneCodeHashByIdInputDto implements UpdateTelegramAppPhoneCodeHashByIdArgs {
  id: string;
  organizationId: string;
  phoneCodeHash: string;
}

export class UpdateTelegramAppPhoneCodeHashByIdOutputDto implements NonNullable<UpdateTelegramAppPhoneCodeHashByIdReturns> {
  id: string;
}
