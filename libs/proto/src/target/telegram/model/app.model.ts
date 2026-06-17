import { Field, InputType, Int, ObjectType, ID } from "@nestjs/graphql";
import type { TelegramApp } from "../telegram.interfaces";
import { TelegramChannelModel } from "./channel.model";

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  apiHash: string;

  @Field(() => String)
  apiId: string;

  @Field(() => Boolean)
  active: boolean;

  @Field(() => String)
  password: string;

  @Field(() => String)
  phone: string;

  @Field(() => String)
  phoneCodeHash: string;

  @Field(() => String)
  sessionString: string;

  @Field(() => [TelegramChannelModel])
  channels: TelegramChannelModel[];

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;
  // @Field(() => [AdminedPublicChannelModel])
  // adminedPublicChannels: AdminedPublicChannelModel[];
}

@InputType()
export class CreateTelegramAppInput {
  @Field(() => String)
  name: string;

  @Field(() => String)
  apiHash: string;

  @Field(() => String)
  apiId: string;

  @Field(() => String)
  phone: string;

  @Field(() => String)
  password: string;
}

@ObjectType()
export class GetTelegramAppsCountByAccountOutput {
  @Field(() => Int)
  count: number;
}

@ObjectType()
export class SendCodeByIdOutput {
  @Field(() => Boolean)
  sent: boolean;

  @Field(() => String)
  phoneCodeHash: string;

  @Field(() => Boolean)
  isCodeVIaApp: boolean;
}

@ObjectType()
export class VerifyCodeByIdOutput {
  @Field(() => Boolean)
  verified: boolean;
}

@ObjectType()
export class DeactivateByIdOutput {
  @Field(() => Boolean)
  active: boolean;
}

@ObjectType()
export class AdminedPublicChannelPhotoModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  buffer: string;
}

@ObjectType()
export class AdminedPublicChannelModel {
  @Field(() => String)
  title: string;

  // @Field(() => Int!)
  // participantsCount: number;

  @Field(() => Boolean)
  creator: boolean;

  @Field(() => String)
  date: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String)
  accessHash: string;

  @Field(() => AdminedPublicChannelPhotoModel)
  photo?: AdminedPublicChannelPhotoModel;
}
