import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { TelegramApp } from '../../telegram.interfaces';
import { TelegramChannelModel } from '../../channel';
import { SendCodeByAppIdOutputDto, VerifyCodeByAppIdOutputDto } from '../dtos';

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  account: string;

  @Field((type) => String)
  apiHash: string;

  @Field((type) => String)
  apiId: string;

  @Field((type) => Boolean)
  active: boolean;

  @Field((type) => String)
  password: string;

  @Field((type) => String)
  phone: string;

  @Field((type) => String)
  phoneCodeHash: string;

  @Field((type) => String)
  sessionString: string;

  @Field((type) => [TelegramChannelModel])
  channels: TelegramChannelModel[];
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
export class SendCodeByAppIdOutput extends SendCodeByAppIdOutputDto {
  @Field((type) => Boolean)
  sent: boolean;

  @Field((type) => String)
  phoneCodeHash: string;

  @Field((type) => Boolean)
  isCodeVIaApp: boolean;
}

@ObjectType()
export class VerifyCodeByAppIdOutput extends VerifyCodeByAppIdOutputDto {
  @Field((type) => Boolean)
  verified: boolean;
}
