import { Field, HideField, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Plan } from '../../cms.interfaces';
import { PublicationModel } from '../../publication';
import { CreatePlanRequest } from '../plan.pb';

@ObjectType()
export class PlanModel implements Plan {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channel: string;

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
}

@InputType()
export class CreatePlanInput implements CreatePlanRequest {
  @Field((type) => String)
  name: string;

  @Field((type) => String)
  channel: string;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;
}
