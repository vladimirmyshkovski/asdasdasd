import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { TelegramApp } from '../../telegram.interfaces';
import { TelegramChannelModel } from '../../channel';
import { CreateTelegramAppRequest } from '../../app.pb.js';

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field((type) => Int)
  id: string;

  @Field((type) => String)
  account: string;

  @Field((type) => String)
  apiHash: string;

  @Field((type) => Int)
  apiId: number;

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
export class CreateTelegramAppInput implements CreateTelegramAppRequest {
  @Field((type) => String)
  account: string;

  @Field((type) => String)
  name: string;

  @Field((type) => String)
  apiHash: string;

  @Field((type) => Int)
  apiId: number;

  @Field((type) => String)
  phone: string;

  @Field((type) => String)
  password: string;
}
