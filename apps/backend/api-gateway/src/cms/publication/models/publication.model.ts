import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type {
  Publication,
  PublicationStatus,
  PublicationJob,
} from '../../cms.interfaces';
import { PlanModel } from '../../plan';
import { CreatePublicationRequest } from '@kvads/proto/dist/target/cms/publication.pb';

@ObjectType()
export class PublicationJobModel implements PublicationJob {
  id: string;
  jobId: string;
  startDate: Date;
  endDate: Date;
  updatedAt: Date;
  createdAt: Date;
  startAt: Date;
  endAt: Date;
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

  @Field((type) => Date)
  createdAt: Date;

  @Field((type) => Date)
  updatedAt: Date;

  @Field((type) => Date)
  startAt: Date;

  @Field((type) => Date)
  endAt: Date;

  @Field((type) => PublicationJobModel)
  jobs: Array<PublicationJob>;

  @Field((type) => Boolean)
  isDeleted: boolean;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field((type) => String)
  planId: string;

  @Field((type) => String!)
  postId: string;

  @Field((type) => String!)
  contentId: string;

  @Field((type) => String!, { nullable: true })
  startDate: string;

  @Field((type) => String!, { nullable: true })
  endDate: string;
}
