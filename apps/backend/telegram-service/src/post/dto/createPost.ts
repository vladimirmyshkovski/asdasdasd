import { IsUUID, IsUrl } from 'class-validator';
import {
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
} from '../../../edgeql/queries';

export class CreateTelegramPostInputDto implements CreateTelegramPostArgs {
  @IsUUID()
  channel: string;

  @IsUrl()
  url: string;
}

export class CreateTelegramPostOutputDto implements CreateTelegramPostReturns {
  @IsUUID()
  id: string;
}
