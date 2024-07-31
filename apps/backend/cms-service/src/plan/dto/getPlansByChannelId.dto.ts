import {
  GetPlansByChannelIdArgs,
  GetPlansByChannelIdReturns,
} from '../../../edgeql/queries';

type GetPlansByChannelIdReturnsItem = GetPlansByChannelIdReturns[number];

export class GetPlansByChannelIdInputDto implements GetPlansByChannelIdArgs {
  channelId: string;
}

export class GetPlansByChannelIdOutputDto
  implements GetPlansByChannelIdReturnsItem
{
  id: string;
  name: string;
  isDeleted: boolean;
  startAt: Date;
  endAt: Date;
  channelId: string;
}
