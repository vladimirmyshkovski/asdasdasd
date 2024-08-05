import { Field, HideField, ID, InputType, ObjectType } from '@nestjs/graphql';
import { Plan } from '@kvads/proto/dist/target/cms/cms.interfaces';
import { PublicationModel } from '../../publication/models';
import { CreatePlanRequest } from '@kvads/proto/dist/target/cms/plan.pb';
import { TelegramChannelModel } from '../../../telegram/channel/models';

@ObjectType()
export class PlanModel implements Plan {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  channelId: string;

  @Field(() => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field(() => [PublicationModel])
  publications: Array<PublicationModel>;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  startDate: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;

  @Field(() => Date, { nullable: true })
  endDate: Date;

  @HideField()
  isDeleted: boolean;
}

@InputType()
export class CreatePlanInput implements CreatePlanRequest {
  @Field(() => String)
  name: string;

  @Field(() => String)
  channelId: string;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;
}

@InputType()
export class UpdatePlanInput extends CreatePlanInput {
  @Field(() => ID!)
  id: string;
}
