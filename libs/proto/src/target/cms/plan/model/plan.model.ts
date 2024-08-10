import { Field, HideField, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Plan } from '../../cms.interfaces';
import { PublicationModel } from '../../publication/model';
import { CreatePlanRequest } from '../../plan.pb';
import { TelegramChannelModel } from '../../../telegram/model';

@ObjectType()
export class PlanModel implements Plan {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channelId: string;

  @Field((type) => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field((type) => [PublicationModel])
  publications: Array<PublicationModel>;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  startDate: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Date, { nullable: true })
  endDate: Date;

  @HideField()
  isDeleted: boolean;

  @Field((type) => Number, { nullable: true })
  totalPublicationsCount: number;

  @Field((type) => Number, { nullable: true })
  archivedPublicationsCount: number;

  @Field((type) => Number, { nullable: true })
  createdPublicationsCount: number;

  @Field((type) => Number, { nullable: true })
  planedPublicationsCount: number;

  @Field((type) => Number, { nullable: true })
  publishedPublicationsCount: number;

  @Field((type) => [PublicationModel], { nullable: true })
  totalPublications: PublicationModel[];

  @Field((type) => [PublicationModel], { nullable: true })
  archivedPublications: [];

  @Field((type) => [PublicationModel], { nullable: true })
  createdPublications: [];

  @Field((type) => [PublicationModel], { nullable: true })
  canceledPublications: PublicationModel[];

  @Field((type) => [PublicationModel], { nullable: true })
  planedPublications: PublicationModel[];

  @Field((type) => [PublicationModel], { nullable: true })
  publishedPublications: PublicationModel[];

  @Field((type) => [PublicationModel], { nullable: true })
  completedPublications: PublicationModel[];
}

@InputType()
export class CreatePlanInput implements CreatePlanRequest {
  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channelId: string;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;
}
