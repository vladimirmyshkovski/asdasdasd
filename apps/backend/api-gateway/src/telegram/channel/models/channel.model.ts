import { InputType, Field, Int, ObjectType } from '@nestjs/graphql';
import type { TelegramChannel } from '../../telegram.interfaces';
import { TelegramAppModel } from '../../app';
import {
  CreateTelegramChannelsRequest,
  UpdateTelegramChannelByIdRequest,
} from '../channel.pb.js';

@ObjectType()
export class TelegramChannelModel implements TelegramChannel {
  @Field((type) => String)
  id: string;

  @Field((type) => TelegramAppModel)
  app: TelegramAppModel;

  @Field((type) => String)
  account: string;

  @Field((type) => String)
  username: string;

  @Field((type) => String)
  accessHash: string;

  @Field((type) => Boolean)
  active: boolean;

  @Field((type) => String)
  raw: string;

  @Field((type) => Boolean)
  selected: boolean;

  @Field((type) => String)
  channelId: string;
}

@InputType()
export class CreateTelegramChannelsInput
  implements CreateTelegramChannelsRequest
{
  @Field((type) => String)
  account: string;

  @Field((type) => [UpdateTelegramChannelByIdInput])
  channels: UpdateTelegramChannelByIdInput[];
}

@InputType()
export class UpdateTelegramChannelByIdInput
  implements UpdateTelegramChannelByIdRequest
{
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  appId: string;

  @Field((type) => String)
  account: string;

  @Field((type) => String)
  username: string;

  @Field((type) => String)
  accessHash: string;

  @Field((type) => Boolean)
  active: boolean;

  @Field((type) => String)
  raw: string;

  @Field((type) => Boolean)
  selected: boolean;

  @Field((type) => String)
  channelId: string;
}
