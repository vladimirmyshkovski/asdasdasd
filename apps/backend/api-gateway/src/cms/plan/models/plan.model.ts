import { Field, HideField, ID, InputType, ObjectType } from '@nestjs/graphql';
import { Plan } from '@kvads/proto/dist/target/cms/cms.interfaces';
import { PublicationModel } from '../../publication/models';
import { CreatePlanRequest } from '@kvads/proto/dist/target/cms/plan.pb';
import { TelegramChannelModel } from '../../../telegram/channel/models';

@ObjectType()
export class PlanModel implements Plan {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  channelId: string;

  @Field(() => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field(() => [PublicationModel])
  publications: Array<PublicationModel>;

  @HideField()
  deletedAt: Date;

  @HideField()
  createdAt: Date;

  @HideField()
  updatedAt: Date;

  @HideField()
  startAt: Date;

  @HideField()
  endAt: Date;

  @Field(() => Date, { nullable: true })
  startDate: Date | null;

  @Field(() => Date, { nullable: true })
  endDate: Date | null;

  @Field(() => Date, { nullable: true })
  deletedDate: Date | null;

  @Field(() => Date, { nullable: true })
  createdDate: Date | null;

  @Field(() => Date, { nullable: true })
  updatedDate: Date | null;

  @Field(() => Boolean)
  isDeleted: boolean;

  @Field(() => [PublicationModel], { nullable: true })
  totalPublications: PublicationModel[];

  @Field(() => [PublicationModel], { nullable: true })
  archivedPublications: [];

  @Field(() => [PublicationModel], { nullable: true })
  createdPublications: [];

  @Field(() => [PublicationModel], { nullable: true })
  canceledPublications: PublicationModel[];

  @Field(() => [PublicationModel], { nullable: true })
  plannedPublications: PublicationModel[];

  @Field(() => [PublicationModel], { nullable: true })
  publishedPublications: PublicationModel[];

  @Field(() => [PublicationModel], { nullable: true })
  completedPublications: PublicationModel[];

  @Field(() => Number)
  totalPublicationsCount: number;

  @Field(() => Number)
  archivedPublicationsCount: number;

  @Field(() => Number)
  createdPublicationsCount: number;

  @Field(() => Number)
  plannedPublicationsCount: number;

  @Field(() => Number)
  publishedPublicationsCount: number;
}

@InputType()
export class CreatePlanInput implements CreatePlanRequest {
  @Field(() => String)
  name: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String, { nullable: true })
  startDate?: string;

  @Field(() => String, { nullable: true })
  endDate?: string;
}

@InputType()
export class UpdatePlanInput extends CreatePlanInput {
  @Field(() => ID)
  id: string;
}

@ObjectType()
export class DeletePlanOutput {
  @Field(() => ID)
  id: string;
}
