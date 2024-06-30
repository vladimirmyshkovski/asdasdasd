import { Field, HideField, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Plan } from '../../cms.interfaces';
import { PublicationModel } from '../../publication';
import { CreatePlanRequest } from '../plan.pb';

@ObjectType()
export class PlanModel implements Plan {
  @Field((type) => Int)
  id: string;

  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channel: string;

  @Field((type) => [PublicationModel])
  @HideField()
  publications: Array<PublicationModel>;

  @Field((type) => Date)
  createdAt: Date;

  @Field((type) => Date)
  updatedAt: Date;

  @Field((type) => Date)
  startAt: Date;

  @Field((type) => Date)
  endAt: Date;

  @HideField()
  isDeleted: boolean;
}

@InputType()
export class CreatePlanInput implements CreatePlanRequest {
  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channel: string;

  @Field((type) => Date)
  startAt: Date;

  @Field((type) => Date)
  endAt: Date;
}
