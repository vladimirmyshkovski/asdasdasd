import { Field, HideField, InputType, Int, ObjectType } from '@nestjs/graphql';
import type {
  Publication,
  PublicationStatus,
  PublicationJob,
} from '../../cms.interfaces';
import { PlanModel } from '../../plan';
import { CreatePublicationRequest } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { ContentModel } from '../../content/models';
import { TelegramChannelModel } from '../../../telegram';

@ObjectType()
export class PublicationJobModel implements PublicationJob {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  jobId: string;

  @Field((type) => Date, { nullable: true })
  startDate: Date;

  @Field((type) => Date, { nullable: true })
  endDate: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Boolean!)
  isDeleted: boolean;
}

@ObjectType()
export class PublicationModel implements Publication {
  @Field((type) => String)
  id: string;

  @Field((type) => PlanModel)
  plan: PlanModel;

  @Field((type) => String)
  status: PublicationStatus;

  @Field((type) => PublicationJobModel)
  jobs: Array<PublicationJob>;

  @Field((type) => Boolean)
  isDeleted: boolean;

  @Field((type) => ContentModel, { nullable: true })
  content: ContentModel;

  @Field((type) => String, { nullable: true })
  channelId: string;

  @Field((type) => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field((type) => String, { nullable: true })
  postId: string;

  @Field((type) => Date, { nullable: true })
  startDate?: Date;

  @Field((type) => Date, { nullable: true })
  endDate?: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field((type) => String!)
  planId: string;

  @HideField()
  postId: string;

  @Field((type) => String!)
  contentId: string;

  @Field((type) => String!)
  channelId: string;

  @Field((type) => String!, { nullable: true })
  startDate: string;

  @Field((type) => String!, { nullable: true })
  endDate: string;
}
