import {
  GetPlansByChannelArgs,
  GetPlansByChannelReturns,
} from '@apps/backend/cms-service/edgeql/queries';

type GetPlansByChannelReturnsItem = GetPlansByChannelReturns[number];

export class GetAllPlansByChannelInputDto implements GetPlansByChannelArgs {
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
