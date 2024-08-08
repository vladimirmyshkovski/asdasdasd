import { Field, HideField, ID, InputType, ObjectType } from '@nestjs/graphql';
import {
  Publication,
  PublicationStatus,
  PublicationJob,
} from '@kvads/proto/dist/target/cms/cms.interfaces';
import { PlanModel } from '../../plan/models';
import { CreatePublicationRequest } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { ContentModel } from '../../content/models';
import { TelegramChannelModel } from '../../../telegram/channel/models';

@ObjectType()
export class PublicationJobModel implements PublicationJob {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  jobId: string;

  @Field(() => Date, { nullable: true })
  startDate: Date;

  @Field(() => Date, { nullable: true })
  endDate: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;

  @Field(() => Boolean!)
  isDeleted: boolean;
}

@ObjectType()
export class PublicationModel implements Publication {
  @Field(() => ID!)
  id: string;

  @Field(() => PlanModel)
  plan: PlanModel;

  @Field(() => String)
  status: PublicationStatus;

  @Field(() => PublicationJobModel)
  jobs: Array<PublicationJob>;

  @Field(() => Boolean)
  isDeleted: boolean;

  @Field(() => ContentModel, { nullable: true })
  content: ContentModel;

  @Field(() => String, { nullable: true })
  channelId: string;

  @Field(() => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field(() => String, { nullable: true })
  postId: string;

  @Field(() => Date, { nullable: true })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true })
  endDate?: Date | null;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field(() => String!)
  planId: string;

  @HideField()
  postId: string;

  @Field(() => String!)
  contentId: string;

  @Field(() => String!)
  channelId: string;

  @Field(() => String!, { nullable: true })
  startDate?: string;

  @Field(() => String!, { nullable: true })
  endDate?: string;
}

@InputType()
export class UpdatePublicationInput extends CreatePublicationInput {
  @Field(() => ID!)
  id: string;
}

@ObjectType()
export class DeletePublicationOutput {
  @Field(() => ID!)
  id: string;
}
