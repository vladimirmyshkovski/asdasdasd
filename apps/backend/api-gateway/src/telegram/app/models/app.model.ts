import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { TelegramApp } from '../../telegram.interfaces';
import { TelegramChannelModel } from '../../channel';
import { SendCodeByIdOutputDto, VerifyCodeByIdOutputDto } from '../dtos';

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field(() => String)
  id: string;

  @Field(() => String)
  account: string;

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

  @Field(() => [AdminedPublicChannelModel])
  adminedPublicChannels: AdminedPublicChannelModel[];
}

@InputType()
export class CreateTelegramAppInput {
  @Field((type) => String)
  name: string;

  @Field((type) => String)
  apiHash: string;

  @Field((type) => String)
  apiId: string;

  @Field((type) => String)
  phone: string;

  @Field((type) => String)
  password: string;
}

@ObjectType()
export class GetTelegramAppsCountByAccountOutput {
  @Field((type) => Int)
  count: number;
}

@ObjectType()
export class SendCodeByIdOutput extends SendCodeByIdOutputDto {
  @Field((type) => Boolean)
  sent: boolean;

  @Field((type) => String)
  phoneCodeHash: string;

  @Field((type) => Boolean)
  isCodeVIaApp: boolean;
}

@ObjectType()
export class VerifyCodeByIdOutput extends VerifyCodeByIdOutputDto {
  @Field((type) => Boolean)
  verified: boolean;
}

@ObjectType()
export class DeactivateByIdOutput {
  @Field((type) => Boolean)
  active: boolean;
}

@ObjectType()
export class AdminedPublicChannelPhotoModel {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  buffer: string;
}

@ObjectType()
export class AdminedPublicChannelModel {
  @Field((type) => String)
  title: string;

  @Field((type) => Int)
  participantsCount: number;

  @Field((type) => Boolean)
  creator: boolean;

  @Field((type) => String)
  date: string;

  @Field((type) => String)
  username: string;

  @Field((type) => String)
  channelId: string;

  @Field((type) => String)
  accessHash: string;

  @Field((type) => AdminedPublicChannelPhotoModel)
  photo?: AdminedPublicChannelPhotoModel;
}
