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
  startDate: string;
  endDate: string;
  createdDate: string;
  updatedDate: string;
  deletedDate: string;
  isDeleted: boolean;
}
