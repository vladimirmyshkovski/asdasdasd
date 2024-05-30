import type { TelegramChannel } from '../../../../../telegram-service/src/schema.ts';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { TelegramAppModel } from './app.model.js';

@ObjectType()
export class TelegramChannelModel implements TelegramChannel {
  @Field((type) => Int)
  id: string;

  @Field()
  account: string;

  @Field()
  username: string;

  @Field()
  accessHash: string;

  @Field()
  active: boolean;

  @Field((type) => [TelegramAppModel])
  apps: TelegramAppModel[];

  @Field()
  raw: string;

  @Field()
  selected: boolean;

  @Field()
  channelId: string;
}
