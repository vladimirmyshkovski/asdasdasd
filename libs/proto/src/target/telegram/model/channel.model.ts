import {
  InputType,
  Field,
  Int,
  ObjectType,
  HideField,
  ID,
} from "@nestjs/graphql";
import { TelegramChannel } from "../telegram.interfaces";
import { TelegramAppModel } from "./app.model";
import { UpdateTelegramChannelByIdRequest } from "../channel.pb";

@ObjectType()
export class TelegramChannelModel implements TelegramChannel {
  @Field(() => ID)
  id: string;

  @Field(() => TelegramAppModel)
  app: TelegramAppModel;

  @Field(() => TelegramChannelModel)
  channel: TelegramChannelModel;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  accessHash: string;

  @HideField()
  raw: string;

  @Field(() => Boolean)
  selected: boolean;

  @Field(() => String)
  channelId: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;
}

@InputType()
export class CreateTelegramChannelsInput {
  @HideField()
  organizationId: string;

  @Field(() => [CreateTelegramChannelByIdInput])
  channels: CreateTelegramChannelByIdInput[];
}

@ObjectType()
export class CreateTelegramChannelsOutput {
  @Field(() => [CreateTelegramChannelByIdOutput])
  channels: CreateTelegramChannelByIdOutput[];
}

@ObjectType()
export class GetTelegramChannelsCountByAccountOutput {
  @Field(() => Int)
  count: number;
}

@InputType()
export class CreateTelegramChannelByIdInput {
  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => Boolean)
  selected: false;

  @Field(() => String)
  accessHash: string;

  @Field(() => String)
  raw: string;

  @Field(() => String)
  channelId: string;
}

@ObjectType()
export class CreateTelegramChannelByIdOutput {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  username: string;
}

@InputType()
export class UpdateTelegramChannelByIdInput implements UpdateTelegramChannelByIdRequest {
  @Field(() => String)
  id: string;

  @Field(() => String)
  appId: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  accessHash: string;

  @Field(() => Boolean)
  active: boolean;

  @Field(() => String)
  raw: string;

  @Field(() => Boolean)
  selected: boolean;

  @Field(() => String)
  channelId: string;
}
