import {
  GetPlansByChannelArgs,
  GetPlansByChannelReturns,
} from '../../../edgeql/queries';

type GetPlansByChannelReturnsItem = GetPlansByChannelReturns[number];

export class GetPlansByChannelInputDto implements GetPlansByChannelArgs {
  channel: string;
}

export class GetPlansByChannelOutputDto
  implements GetPlansByChannelReturnsItem
{
  id: string;
  name: string;
  isDeleted: boolean;
  startAt: Date;
  endAt: Date;
  channel: string;
}
