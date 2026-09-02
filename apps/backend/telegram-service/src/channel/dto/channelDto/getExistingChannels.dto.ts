import {
  GetExistingChannelsArgs,
  GetExistingChannelsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class GetExistingChannelsInputDto implements GetExistingChannelsArgs {
  data: any;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

type GetExistingChannelsUsername = GetExistingChannelsReturns[number];

export class GetExistingChannelsOutputDto implements GetExistingChannelsUsername {
  username: string;
}
