/*
import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  PublicationActionOrderStatus,
  PublicationActionOrder
} from '@kvads/proto/dist/target/cms/cms.interfaces';
import { PublicationActionOrderExecutionModel, PublicationModel } from './publication.model';

@ObjectType()
export class PublicationActionOrderModel implements PublicationActionOrder {
  @Field((type) => ID!)
  id: string;

  @Field((type) => Number)
  count: number;

  @Field((type) => Number, { nullable: true })
  totalExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  archivedExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  createdExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  canceledExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  completedExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  processedExecutionsCount: number;

  @Field((type) => String, { nullable: true })
  status: PublicationActionOrderStatus;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Boolean, { nullable: true })
  isDeleted: boolean;

  @Field((type) => Boolean, { nullable: true })
  completed: boolean;

  @Field((type) => PublicationActionOrderExecutionModel, { nullable: true })
  executions: PublicationActionOrderExecutionModel[];

  @Field((type) => PublicationModel, { nullable: true })
  publication: PublicationModel;
}
*/
