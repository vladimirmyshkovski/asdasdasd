import { number } from '@apps/backend/telegram-service/edgeql/modules/std';
import {
  GetExistingChannelsArgs,
  GetExistingChannelsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class GetExistingChannelsInputDto implements GetExistingChannelsArgs {
  data: any;
}

type GetExistingChannelsUsername = GetExistingChannelsReturns[number];

export class GetExistingChannelsOutputDto
  implements GetExistingChannelsUsername
{
  username: string;
}
