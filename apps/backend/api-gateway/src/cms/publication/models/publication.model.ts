import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Publication, PublicationStatus } from '../../cms.interfaces';
import { PlanModel } from '../../plan';
import { CreatePublicationRequest } from '../publication.pb';

@ObjectType()
export class PublicationModel implements Publication {
  @Field((type) => Int)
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

  @Field((type) => String!)
  startDate: string;

  @Field((type) => String!)
  endDate: string;
}
