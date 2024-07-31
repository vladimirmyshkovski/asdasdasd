import { InputType, Field, Int, ObjectType, HideField } from '@nestjs/graphql';
import type { TelegramChannel } from '../../telegram.interfaces';
import { TelegramAppModel } from '../../app';
import { UpdateTelegramChannelByIdRequest } from '@kvads/proto/dist/target/telegram/channel.pb';

@ObjectType()
export class TelegramChannelModel implements TelegramChannel {
  @Field((type) => String)
  id: string;

  @Field((type) => TelegramAppModel)
  app: TelegramAppModel;

  @Field((type) => TelegramChannelModel)
  channel: TelegramChannelModel;

  @Field((type) => String)
  account: string;

  @Field((type) => String)
  username: string;

  @Field((type) => String)
  accessHash: string;

  @HideField()
  raw: string;

  @Field((type) => Boolean)
  selected: boolean;

  @Field((type) => String)
  channelId: string;
}

@InputType()
export class CreateTelegramChannelsInput {
  @HideField()
  account: string;

  @Field((type) => [CreateTelegramChannelByIdInput])
  channels: CreateTelegramChannelByIdInput[];
}

@ObjectType()
export class CreateTelegramChannelsOutput {
  @Field((type) => [CreateTelegramChannelByIdOutput])
  channels: CreateTelegramChannelByIdOutput[];
}

@ObjectType()
export class GetTelegramChannelsCountByAccountOutput {
  @Field((type) => Int)
  count: number;
}

@InputType()
export class CreateTelegramChannelByIdInput {
  @Field((type) => String)
  appId: string;

  @Field((type) => String)
  username: string;

  @Field((type) => Boolean)
  selected: false;

  @Field((type) => String)
  accessHash: string;

  @Field((type) => String)
  raw: string;

  @Field((type) => String)
  channelId: string;
}

@ObjectType()
export class CreateTelegramChannelByIdOutput {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  username: string;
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
