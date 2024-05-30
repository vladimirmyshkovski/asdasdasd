import type { TelegramApp } from '../../../../../telegram-service/src/schema.ts';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { TelegramChannelModel } from '../../channel';

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field((type) => Int)
  id: string;

  @Field()
  account: string;

  @Field()
  apiHash: string;

  @Field()
  apiId: number;

  @Field()
  active: boolean;

  @Field()
  password: string;

  @Field()
  phone: string;

  @Field()
  phoneCodeHash: string;

  @Field()
  sessionString: string;

  @Field((type) => [TelegramChannelModel])
  channels: TelegramChannelModel[];
}
